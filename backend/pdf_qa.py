"""
VeriText AI - PDF Question Answering Module
=============================================
Processes PDF documents and answers questions using vector similarity search.

Pipeline:
1. PDF Upload → Text Extraction (PyPDF2)
2. Text Chunking → Sentence-level splitting
3. Embedding Generation (SentenceTransformers or TF-IDF fallback)
4. Vector Storage (FAISS or scikit-learn fallback)
5. Semantic Retrieval → Answer construction
"""

import os
import numpy as np
import torch
from typing import List, Dict

# Attempt to import ML libraries with graceful fallbacks
try:
    from sentence_transformers import SentenceTransformer
    HAS_SENTENCE_TRANSFORMERS = True
except ImportError:
    HAS_SENTENCE_TRANSFORMERS = False

try:
    import faiss
    HAS_FAISS = True
except ImportError:
    HAS_FAISS = False

try:
    from PyPDF2 import PdfReader
    HAS_PYPDF = True
except ImportError:
    HAS_PYPDF = False

try:
    import docx
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False

try:
    from transformers import pipeline
    HAS_PIPELINE = True
except ImportError:
    HAS_PIPELINE = False

import nltk
from nltk.tokenize import sent_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

nltk.download('punkt', quiet=True)
nltk.download('punkt_tab', quiet=True)


class DocumentQA:
    """
    Handles PDF upload, text extraction, indexing, and question answering.
    
    Supports two search methods:
    - Semantic search via SentenceTransformers + FAISS (if available)
    - TF-IDF cosine similarity fallback (always available)
    """

    def __init__(self):
        self.documents = {}  # Store processed documents in memory
        self.model = None

        # Try to load sentence transformer model (EYES - Retrieval)
        if HAS_SENTENCE_TRANSFORMERS:
            try:
                print("Loading SentenceTransformer for Retrieval...")
                self.model = SentenceTransformer('all-MiniLM-L6-v2')
            except Exception as e:
                print(f"Error loading SentenceTransformer: {e}")
                self.model = None
                
        # Try to load text-generation model (BRAIN - Synthesis)
        self.generator = None
        if HAS_PIPELINE:
            try:
                print("Loading LLM Generative Engine (Qwen2.5-0.5B-Instruct) on MPS...")
                self.generator = pipeline(
                    "text-generation", 
                    model="Qwen/Qwen2.5-0.5B-Instruct", 
                    torch_dtype=torch.float16,
                    device="mps" # Explicitly use MPS for Apple Silicon
                )
            except Exception as e:
                print(f"Error loading generator LLM: {e}")

    def extract_text(self, file_path: str) -> str:
        """Extract all text content from a PDF or DOCX file."""
        text = ""
        ext = file_path.lower().split('.')[-1]
        
        if ext == 'pdf':
            if not HAS_PYPDF:
                raise ImportError("PyPDF2 is required for PDF processing.")
            reader = PdfReader(file_path)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        elif ext in ['doc', 'docx']:
            if not HAS_DOCX:
                raise ImportError("python-docx is required for Word document processing.")
            doc = docx.Document(file_path)
            for para in doc.paragraphs:
                if para.text:
                    text += para.text + "\n"
        else:
            raise ValueError(f"Unsupported file extension: {ext}")
            
        return text.strip()

    def chunk_text(self, text: str, chunk_size: int = 3) -> List[str]:
        """
        Split text into overlapping chunks of sentences
        for better retrieval granularity.
        """
        sentences = sent_tokenize(text)
        chunks = []

        for i in range(0, len(sentences), chunk_size):
            chunk = ' '.join(sentences[i:i + chunk_size])
            if chunk.strip():
                chunks.append(chunk.strip())

        return chunks

    def process_document(self, doc_id: str, text: str) -> Dict:
        """
        Process a document: chunk it and create a searchable index.
        Returns metadata about the processed document.
        """
        chunks = self.chunk_text(text)

        if not chunks:
            return {"error": "No text content found in document"}

        doc_data = {
            "chunks": chunks,
            "text": text,
            "num_chunks": len(chunks)
        }

        if self.model and HAS_FAISS:
            # Use sentence-transformers + FAISS for semantic search
            embeddings = self.model.encode(chunks)
            dimension = embeddings.shape[1]
            index = faiss.IndexFlatL2(dimension)
            index.add(np.array(embeddings).astype('float32'))
            doc_data["index"] = index
            doc_data["embeddings"] = embeddings
            doc_data["method"] = "semantic"
        else:
            # Fallback: TF-IDF based search
            vectorizer = TfidfVectorizer(stop_words='english')
            tfidf_matrix = vectorizer.fit_transform(chunks)
            doc_data["vectorizer"] = vectorizer
            doc_data["tfidf_matrix"] = tfidf_matrix
            doc_data["method"] = "tfidf"

        self.documents[doc_id] = doc_data

        return {
            "doc_id": doc_id,
            "num_chunks": len(chunks),
            "method": doc_data.get("method", "unknown"),
            "preview": text[:500] + "..." if len(text) > 500 else text
        }

    def answer_question(self, doc_id: str, question: str,
                        top_k: int = 5, mode: str = "direct") -> Dict:
        """
        Answer a question based on a previously processed document.
        Retrieves the most relevant passages and delegates synthesis to the LLM.
        """
        if doc_id not in self.documents:
            return {
                "error": "Document not found. Please upload a document first."
            }

        doc = self.documents[doc_id]
        chunks = doc["chunks"]

        if doc.get("method") == "semantic" and self.model:
            # Semantic search with FAISS
            query_embedding = self.model.encode([question])
            D, I = doc["index"].search(
                np.array(query_embedding).astype('float32'),
                min(top_k, len(chunks))
            )
            relevant_chunks = [chunks[i] for i in I[0] if i < len(chunks)]
            scores = [float(1 / (1 + d)) for d in D[0]]
        else:
            # TF-IDF fallback
            vectorizer = doc["vectorizer"]
            tfidf_matrix = doc["tfidf_matrix"]
            query_vec = vectorizer.transform([question])
            similarities = cosine_similarity(query_vec, tfidf_matrix)[0]
            top_indices = similarities.argsort()[-top_k:][::-1]
            relevant_chunks = [chunks[i] for i in top_indices]
            scores = [float(similarities[i]) for i in top_indices]

        # Combine relevant passages into context
        context = "\n---\n".join(relevant_chunks)

        if not self.generator:
            # Fallback if no LLM loaded
            return {
                "question": question,
                "answer": f"[LLM not loaded] Found relevant notes:\n\n{context}",
                "relevant_passages": relevant_chunks,
                "confidence_scores": scores
            }
            
        system_prompt = """You are an intelligent study assistant. Your primary task is to read the notes provided below and answer the user's question expertly.

If the user mentions words like 'flowchart', 'mindmap', 'mind map', 'diagram', or 'graph', you MUST construct a Mermaid.js diagram and wrap it inside a markdown block.

CRITICAL RULES FOR MERMAID:
1. You MUST ALWAYS use `graph TD` or `graph LR` exclusively for all diagrams and mind maps. Do NOT use the `mindmap` keyword. It is banned because it causes syntax errors.
2. Form all diagrams as a flowchart tree (e.g., `A[Core Concept] --> B[Sub Concept]`).
3. Node labels MUST contain ACTUAL concepts and facts extracted from the text notes (e.g., `Revenue`, `Expenses`, `Net Profit`). DO NOT output meaningless letters alone.
4. Use simple alphanumeric labels. NEVER use parentheses `()` or square brackets `[]` or quotes `"` inside the text of the node label as they break the parser. Use spaces instead.
5. Use indentation and arrows accurately to show relationships.
6. Ensure the syntax is completely valid. Do not use the `title` keyword inside the mermaid block. Do not add any text inside the code block other than the Mermaid code.
7. Only output ONE diagram per request.
8. Keep the diagram simple. Complexity increases the risk of rendering failure.

ADDITIONAL RULES:
- Whenever you generate a diagram, you MUST also provide a detailed, plain-text explanation of the concepts shown in the diagram underneath it. Never output a diagram without explaining it."""

        if mode == "socratic":
            system_prompt += "\n\n*** SOCRATIC TUTOR MODE ACTIVE ***\nYour job is to NOT give the direct answer. Act as an ethical tutor. Use the provided notes to ask a guiding question back to the student, leading them toward the correct deduction. Encourage critical thinking."

        user_content = f"Notes:\n{context}\n\nQuestion:\n{question}"
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content}
        ]
        
        try:
            # Format and generate
            # Format and generate with optimized parameters
            out = self.generator(
                messages, 
                max_new_tokens=600, 
                return_full_text=False,
                do_sample=True,
                temperature=0.3,
                top_p=0.9
            )
            answer_text = out[0]['generated_text']
        except Exception as e:
            answer_text = f"Error generating answer: {str(e)}"

        return {
            "question": question,
            "answer": answer_text,
            "relevant_passages": relevant_chunks,
            "confidence_scores": scores,
            "method": "Generative RAG"
        }
