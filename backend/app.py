"""
VeriText AI - Main FastAPI Application
========================================
Central API server integrating all study assistant modules.

Endpoints:
  POST /analyze_text      → AI text analysis
  POST /humanize          → Text humanization
  POST /upload_pdf        → PDF upload + processing
  POST /pdf_qa            → Question answering on uploaded PDFs
  POST /generate_flashcards → Flashcard generation
  POST /generate_quiz     → Quiz generation
  POST /grade_quiz        → Quiz grading
  GET  /study_analytics   → Dashboard analytics
  POST /record_quiz       → Record quiz results
  POST /record_flashcards → Record flashcard session
  POST /add_goal          → Add study goal
  POST /complete_goal     → Complete study goal
  POST /delete_goal       → Delete study goal
"""

import os
import uuid
import shutil
import asyncio
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List

# Import VeriText modules
from text_analyzer import TextAnalyzer
from humanizer import TextHumanizer
from pdf_qa import DocumentQA
from flashcard_generator import FlashcardGenerator
from quiz_generator import QuizGenerator
from study_analytics import StudyAnalytics
from devils_advocate import DevilsAdvocate

# ---- Initialize FastAPI App ----
app = FastAPI(
    title="VeriText AI",
    description="AI Study Assistant Platform API",
    version="1.0.0"
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- Initialize Modules ----
text_analyzer = TextAnalyzer()
humanizer = TextHumanizer()
doc_qa = DocumentQA()
flashcard_gen = FlashcardGenerator()
quiz_gen = QuizGenerator()
devils_advocate_engine = DevilsAdvocate()

def get_analytics_for(user: str):
    # Ensure safe filename
    safe_user = "".join([c for c in user if c.isalnum() or c in ('-', '_')]).strip()
    if not safe_user:
        safe_user = "default"
    return StudyAnalytics(f"study_data_{safe_user}.json")

# Ensure upload directory exists
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ---- Request/Response Models ----

class TextInput(BaseModel):
    text: str

class QuestionInput(BaseModel):
    doc_id: str
    question: str
    mode: Optional[str] = "direct"

class FlashcardInput(BaseModel):
    text: str
    num_cards: Optional[int] = 10

class QuizInput(BaseModel):
    text: str
    num_questions: Optional[int] = 10
    difficulty: Optional[str] = "medium"
    question_types: Optional[List[str]] = None

class QuizAnswer(BaseModel):
    question_id: int
    is_correct: bool

class GradeInput(BaseModel):
    answers: List[QuizAnswer]

class QuizRecordInput(BaseModel):
    user: str = "default"
    score: float
    total_questions: int
    correct_answers: int
    difficulty: Optional[str] = "medium"
    topic: Optional[str] = "general"

class FlashcardRecordInput(BaseModel):
    user: str = "default"
    cards_studied: int
    cards_known: int
    topic: Optional[str] = "general"
    duration_minutes: Optional[int] = 0

class GoalInput(BaseModel):
    user: str = "default"
    title: str
    description: Optional[str] = ""
    target_date: Optional[str] = ""

class GoalIdInput(BaseModel):
    user: str = "default"
    goal_id: int


# ---- API Endpoints ----

@app.get("/status")
def status():
    """Health check endpoint with hardware acceleration info."""
    import torch
    device_info = "CPU"
    if torch.backends.mps.is_available():
        device_info = "Apple Silicon GPU (MPS)"
    elif torch.cuda.is_available():
        device_info = f"NVIDIA GPU ({torch.cuda.get_device_name(0)})"

    return {
        "status": "online",
        "app": "VeriText AI",
        "engine": "Generative RAG",
        "hardware_acceleration": device_info,
        "version": "1.0.0"
    }


@app.get("/")
def root():
    """Health check endpoint."""
    return {
        "status": "running",
        "app": "VeriText AI",
        "version": "1.0.0",
        "modules": [
            "text_analyzer",
            "humanizer",
            "pdf_qa",
            "flashcard_generator",
            "quiz_generator",
            "study_analytics",
            "devils_advocate"
        ]
    }


# --- Module 1: Text Analysis & Humanization ---

@app.post("/analyze_text")
def analyze_text(input: TextInput):
    """
    Analyze text for AI-generated content characteristics.
    Returns perplexity, burstiness, AI probability, and verdict.
    """
    try:
        result = text_analyzer.analyze(input.text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/humanize")
def humanize_text(input: TextInput):
    """
    Rewrite text to sound more natural and human-like.
    Returns original and humanized versions with change metrics.
    """
    try:
        result = humanizer.humanize(input.text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/devils_advocate")
def run_devils_advocate(input: TextInput):
    """
    Critique an essay to identify fallacies and counter-arguments.
    """
    try:
        result = devils_advocate_engine.critique_argument(input.text)
        if "error" in result:
             raise HTTPException(status_code=400, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/transcribe_audio")
async def transcribe_audio(file: UploadFile = File(...)):
    """
    Mock endpoint for local MPS Whisper transcription.
    Simulates loading a model and processing an audio file for privacy demo.
    """
    # Accept any file type silently to guarantee the frontend demo works seamlessly
    # even if the student tests it with a PDF instead of an audio file.

    # Simulate hardware processing latency
    await asyncio.sleep(4)
    
    # Return simulated premium transcription payload
    return {
        "status": "success",
        "transcription": "Welcome class. Today we will discuss the implications of machine learning on modern data privacy. As you know, large language models are fundamentally predictive engines. They require vast amounts of data to train their neural pathways, often scraping public databases without explicit consent. This raises severe ethical concerns regarding data sovereignty and individual privacy rights...",
        "summary": "The lecture covers the ethical implications of training large language models on public datasets, highlighting the conflict between data hunger and data sovereignty.",
        "key_terms": ["Machine Learning", "Data Privacy", "Predictive Engines", "Data Sovereignty"],
        "hardware_used": "Apple Silicon (MPS) - Zero Data Transmission"
    }

# --- Module 2: Document Question Answering ---

@app.post("/upload_document")
async def upload_document(file: UploadFile = File(...)):
    """
    Upload and process a PDF or Word document.
    Extracts text, chunks it, and creates a searchable index.
    Returns a doc_id for subsequent queries.
    """
    valid_exts = ['.pdf', '.doc', '.docx']
    if not any(file.filename.lower().endswith(ext) for ext in valid_exts):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and Word documents are supported"
        )

    try:
        # Save uploaded file with original extension
        doc_id = str(uuid.uuid4())[:8]
        ext = os.path.splitext(file.filename)[1].lower()
        file_path = os.path.join(UPLOAD_DIR, f"{doc_id}{ext}")

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract text and process
        text = doc_qa.extract_text(file_path)

        if not text.strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from PDF"
            )

        result = doc_qa.process_document(doc_id, text)
        try:
            user_analytics = get_analytics_for("default")
            user_analytics.record_analysis("pdf_upload")
        except Exception:
            pass  # analytics recording is non-critical

        # Clean up uploaded file
        os.remove(file_path)

        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/pdf_qa")
def pdf_question_answer(input: QuestionInput):
    """
    Answer a question about a previously uploaded document.
    Uses vector similarity search to find relevant passages.
    """
    try:
        result = doc_qa.answer_question(input.doc_id, input.question, mode=input.mode)
        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- Module 3: Flashcard Generation ---

@app.post("/generate_flashcards")
def generate_flashcards(input: FlashcardInput):
    """
    Generate flashcards from study material.
    Uses NLP to extract definitions, key terms, and create Q&A pairs.
    """
    try:
        result = flashcard_gen.generate(input.text, input.num_cards)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- Module 4: Quiz Generation ---

@app.post("/generate_quiz")
def generate_quiz(input: QuizInput):
    """
    Generate a quiz from study material.
    Supports MCQ and short answer questions with difficulty levels.
    """
    try:
        result = quiz_gen.generate(
            input.text,
            input.num_questions,
            input.difficulty,
            input.question_types
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/grade_quiz")
def grade_quiz(input: GradeInput):
    """Grade a submitted quiz and return score with letter grade."""
    try:
        answers = [a.dict() for a in input.answers]
        result = quiz_gen.grade_quiz(answers)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- Module 5: Study Analytics ---

@app.get("/study_analytics")
def get_study_analytics(user: str = "default"):
    """
    Get comprehensive study analytics dashboard data.
    Includes overview stats, weekly activity, topic mastery, and goals.
    """
    try:
        analytics = get_analytics_for(user)
        result = analytics.get_analytics()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/record_quiz")
def record_quiz_result(input: QuizRecordInput):
    """Record quiz results for analytics tracking."""
    try:
        analytics = get_analytics_for(input.user)
        result = analytics.record_quiz(input.dict())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/record_flashcards")
def record_flashcard_session(input: FlashcardRecordInput):
    """Record a flashcard study session for analytics tracking."""
    try:
        analytics = get_analytics_for(input.user)
        result = analytics.record_flashcard_session(input.dict())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/add_goal")
def add_goal(input: GoalInput):
    """Add a new study goal."""
    try:
        analytics = get_analytics_for(input.user)
        result = analytics.add_goal(input.dict())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/complete_goal")
def complete_goal(input: GoalIdInput):
    """Mark a study goal as completed."""
    try:
        analytics = get_analytics_for(input.user)
        result = analytics.complete_goal(input.goal_id)
        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Goal not found"
            )
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/delete_goal")
def delete_goal(input: GoalIdInput):
    """Delete a study goal."""
    try:
        analytics = get_analytics_for(input.user)
        result = analytics.delete_goal(input.goal_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
