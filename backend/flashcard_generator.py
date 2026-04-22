"""
VeriText AI - Flashcard Generator Module
==========================================
Extracts key concepts from study text and generates flashcards.

Methods:
- Definition extraction via regex patterns
- Fill-in-the-blank from key noun identification
- Key term concept cards via TF analysis
"""

import nltk
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.corpus import stopwords
from nltk.tag import pos_tag
from collections import Counter
import re
import random

# Download required NLTK data
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('averaged_perceptron_tagger', quiet=True)
nltk.download('averaged_perceptron_tagger_eng', quiet=True)
nltk.download('punkt_tab', quiet=True)


class FlashcardGenerator:
    """Generates study flashcards from text content."""

    def __init__(self):
        self.stop_words = set(stopwords.words('english'))

    def _extract_key_terms(self, text, num_terms=10):
        """
        Extract key terms using POS tagging and frequency analysis.
        Focuses on nouns and adjectives as they carry core meaning.
        """
        words = word_tokenize(text.lower())
        tagged = pos_tag(words)

        # Keep nouns and adjectives, excluding stopwords and short words
        key_words = []
        for word, tag in tagged:
            if (tag.startswith(('NN', 'JJ'))
                    and word not in self.stop_words
                    and len(word) > 2):
                key_words.append(word)

        freq = Counter(key_words)
        return [term for term, _ in freq.most_common(num_terms)]

    def _extract_definitions(self, text):
        """
        Extract sentences that contain definition-like patterns.
        e.g. "X is a Y", "X refers to Y", "X is defined as Y"
        """
        sentences = sent_tokenize(text)
        definitions = []

        definition_patterns = [
            r'(.+?)\s+is\s+(?:a|an|the)\s+(.+)',
            r'(.+?)\s+refers?\s+to\s+(.+)',
            r'(.+?)\s+(?:can be|is)\s+defined\s+as\s+(.+)',
            r'(.+?)\s+means?\s+(.+)',
            r'(.+?),?\s+which\s+is\s+(.+)',
            r'(.+?)\s+(?:involves?|includes?)\s+(.+)',
        ]

        for sentence in sentences:
            for pattern in definition_patterns:
                match = re.match(pattern, sentence, re.IGNORECASE)
                if match:
                    term = match.group(1).strip()
                    definition = match.group(2).strip()
                    # Only keep reasonable-length definitions
                    if 1 < len(term.split()) < 8 and len(definition.split()) > 3:
                        definitions.append({
                            "term": term,
                            "definition": definition,
                            "source": sentence
                        })
                    break

        return definitions

    def _generate_question_from_sentence(self, sentence):
        """Generate a fill-in-the-blank question from a sentence."""
        words = word_tokenize(sentence)
        tagged = pos_tag(words)

        # Find key nouns in the sentence
        nouns = [
            word for word, tag in tagged
            if tag.startswith('NN') and word.lower() not in self.stop_words
        ]

        if not nouns:
            return None

        # Pick the longest noun as the blank
        key_noun = max(nouns, key=len)
        question = sentence.replace(key_noun, "______")

        return {
            "front": f"Fill in the blank: {question}",
            "back": key_noun,
            "source": sentence
        }

    def generate(self, text, num_cards=10):
        """
        Generate flashcards from text content.
        
        Combines three methods:
        1. Definition-based cards (What is X?)
        2. Fill-in-the-blank cards
        3. Key term concept cards
        
        Returns dict with flashcard list and metadata.
        """
        if not text or len(text.strip()) < 20:
            return {
                "error": "Text too short to generate flashcards",
                "flashcards": []
            }

        flashcards = []

        # Method 1: Definition-based flashcards
        definitions = self._extract_definitions(text)
        for defn in definitions[:num_cards // 2]:
            flashcards.append({
                "id": len(flashcards) + 1,
                "front": f"What is {defn['term']}?",
                "back": defn['definition'],
                "type": "definition"
            })

        # Method 2: Fill-in-the-blank from informative sentences
        sentences = sent_tokenize(text)
        informative = [
            s for s in sentences
            if 8 < len(word_tokenize(s)) < 40
            and not s.endswith('?')
        ]
        random.shuffle(informative)

        for sentence in informative:
            if len(flashcards) >= num_cards:
                break
            qa = self._generate_question_from_sentence(sentence)
            if qa:
                flashcards.append({
                    "id": len(flashcards) + 1,
                    "front": qa["front"],
                    "back": qa["back"],
                    "type": "fill_blank"
                })

        # Method 3: Key term concept cards
        key_terms = self._extract_key_terms(text)
        for term in key_terms:
            if len(flashcards) >= num_cards:
                break
            # Find a sentence containing this term
            for sentence in sentences:
                if (term in sentence.lower()
                        and len(word_tokenize(sentence)) > 5):
                    flashcards.append({
                        "id": len(flashcards) + 1,
                        "front": f"Explain the concept: {term.title()}",
                        "back": sentence.strip(),
                        "type": "concept"
                    })
                    break

        return {
            "flashcards": flashcards[:num_cards],
            "total_generated": len(flashcards[:num_cards]),
            "source_sentences": len(sentences)
        }
