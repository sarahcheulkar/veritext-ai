"""
VeriText AI - Quiz Generator Module
=====================================
Generates quizzes from study material with MCQ and short answer questions.

Features:
- Multiple choice questions with AI-generated distractors
- Short answer questions from key facts
- Difficulty levels (easy, medium, hard)
- Quiz grading with letter grades
"""

import nltk
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.corpus import stopwords, wordnet
from nltk.tag import pos_tag
import random
import re
from collections import Counter

# Download required NLTK data
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)
nltk.download('averaged_perceptron_tagger', quiet=True)
nltk.download('averaged_perceptron_tagger_eng', quiet=True)
nltk.download('punkt_tab', quiet=True)


class QuizGenerator:
    """Generates quizzes from study material with multiple question types."""

    def __init__(self):
        self.stop_words = set(stopwords.words('english'))

    def _get_distractors(self, answer, text, num_distractors=3):
        """
        Generate plausible wrong answers (distractors).
        Uses WordNet synonyms/hypernyms and POS-matched terms from the text.
        """
        distractors = set()

        # Method 1: WordNet-based distractors (semantically related)
        synsets = wordnet.synsets(answer)
        for syn in synsets:
            for hypernym in syn.hypernyms():
                for lemma in hypernym.lemmas():
                    name = lemma.name().replace('_', ' ')
                    if name.lower() != answer.lower():
                        distractors.add(name)
            for lemma in syn.lemmas():
                name = lemma.name().replace('_', ' ')
                if name.lower() != answer.lower():
                    distractors.add(name)

        # Method 2: POS-matched terms from the source text
        words = word_tokenize(text)
        tagged = pos_tag(words)
        answer_tag = pos_tag([answer])[0][1] if answer else 'NN'

        similar_words = [
            word for word, tag in tagged
            if tag == answer_tag
            and word.lower() != answer.lower()
            and word.lower() not in self.stop_words
            and len(word) > 2
        ]

        distractors.update(
            random.sample(similar_words,
                          min(num_distractors, len(similar_words)))
        )

        distractors = list(distractors)[:num_distractors]

        # Pad with generic options if not enough distractors found
        while len(distractors) < num_distractors:
            generic = f"Option {len(distractors) + 1}"
            if generic not in distractors:
                distractors.append(generic)

        return distractors[:num_distractors]

    def _generate_mcq(self, sentence, text, difficulty="medium"):
        """Generate a multiple-choice question from a sentence."""
        words = word_tokenize(sentence)
        tagged = pos_tag(words)

        # Identify candidate answer words (nouns, adjectives)
        candidates = [
            (word, tag) for word, tag in tagged
            if tag.startswith(('NN', 'JJ'))
            and word.lower() not in self.stop_words
            and len(word) > 2
        ]

        if not candidates:
            return None

        # Select answer based on difficulty level
        if difficulty == "easy":
            answer_word, _ = (
                random.choice(candidates[:3])
                if len(candidates) >= 3
                else random.choice(candidates)
            )
        elif difficulty == "hard":
            answer_word, _ = max(candidates, key=lambda x: len(x[0]))
        else:
            answer_word, _ = random.choice(candidates)

        # Create question with blank
        question = sentence.replace(answer_word, "______")
        question = f"Complete the following: {question}"

        # Generate distractors and build option list
        distractors = self._get_distractors(answer_word, text)
        options = distractors + [answer_word]
        random.shuffle(options)
        correct_index = options.index(answer_word)

        return {
            "question": question,
            "options": options,
            "correct_answer": correct_index,
            "answer_text": answer_word,
            "type": "mcq"
        }

    def _generate_short_answer(self, sentence):
        """Generate a short answer question from a sentence."""
        words = word_tokenize(sentence)
        tagged = pos_tag(words)

        # Find key nouns to build the question around
        nouns = [
            word for word, tag in tagged
            if tag.startswith('NN') and word.lower() not in self.stop_words
        ]

        if nouns and len(sentence.split()) > 5:
            key_noun = max(nouns, key=len)
            return {
                "question": (
                    f"According to the text, what is related to "
                    f"'{key_noun}'?"
                ),
                "answer": sentence.strip(),
                "type": "short_answer"
            }

        return None

    def generate(self, text, num_questions=10, difficulty="medium",
                 question_types=None):
        """
        Generate a quiz from text content.
        
        Args:
            text: Source material
            num_questions: Number of questions to generate
            difficulty: easy, medium, or hard
            question_types: List of types (mcq, short_answer)
        
        Returns dict with question list and metadata.
        """
        if not text or len(text.strip()) < 20:
            return {
                "error": "Text too short to generate quiz",
                "questions": []
            }

        if question_types is None:
            question_types = ["mcq", "short_answer"]

        sentences = sent_tokenize(text)
        # Filter for informative, statement-type sentences
        informative = [
            s for s in sentences
            if 8 < len(word_tokenize(s)) < 50
            and not s.endswith('?')
            and not s.startswith(('For example', 'E.g.', 'e.g.'))
        ]

        random.shuffle(informative)
        questions = []

        for sentence in informative:
            if len(questions) >= num_questions:
                break

            # Alternate between MCQ and short answer
            if ("mcq" in question_types
                    and (len(questions) % 2 == 0
                         or "short_answer" not in question_types)):
                q = self._generate_mcq(sentence, text, difficulty)
                if q:
                    q["id"] = len(questions) + 1
                    q["difficulty"] = difficulty
                    questions.append(q)
            elif "short_answer" in question_types:
                q = self._generate_short_answer(sentence)
                if q:
                    q["id"] = len(questions) + 1
                    q["difficulty"] = difficulty
                    questions.append(q)

        return {
            "questions": questions[:num_questions],
            "total_questions": len(questions[:num_questions]),
            "difficulty": difficulty,
            "quiz_id": random.randint(1000, 9999)
        }

    def grade_quiz(self, quiz_answers):
        """
        Grade a submitted quiz.
        Returns score, accuracy, and letter grade.
        """
        total = len(quiz_answers)
        correct = sum(1 for a in quiz_answers if a.get("is_correct", False))

        return {
            "total_questions": total,
            "correct_answers": correct,
            "score": round((correct / max(total, 1)) * 100, 1),
            "accuracy": f"{correct}/{total}",
            "grade": self._get_grade(correct, total)
        }

    def _get_grade(self, correct, total):
        """Assign a letter grade based on percentage."""
        if total == 0:
            return "N/A"
        pct = (correct / total) * 100
        if pct >= 90:
            return "A"
        elif pct >= 80:
            return "B"
        elif pct >= 70:
            return "C"
        elif pct >= 60:
            return "D"
        else:
            return "F"
