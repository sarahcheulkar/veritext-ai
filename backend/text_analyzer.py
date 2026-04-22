"""
VeriText AI - Text Analyzer Module
===================================
Performs AI detection, perplexity analysis, burstiness calculation,
and AI probability scoring using statistical NLP methods.

Uses n-gram models and text structure analysis to determine
whether text was likely written by AI or a human.
"""

import nltk
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.probability import FreqDist
import numpy as np
import math
import re
from collections import Counter
import os
from transformers import pipeline

# Download required NLTK data
nltk.download('punkt', quiet=True)
nltk.download('averaged_perceptron_tagger', quiet=True)
nltk.download('punkt_tab', quiet=True)
nltk.download('universal_tagset', quiet=True)


class TextAnalyzer:
    """
    Analyzes text for AI-generated content characteristics.
    
    Uses multiple statistical features including perplexity,
    burstiness, and structural analysis to estimate AI probability.
    """

    def __init__(self):
        print("Checking for custom local AI detector model...")
        custom_model_dir = "custom_ai_detector"
        if os.path.exists(custom_model_dir):
            print("Found custom model! Initializing custom trained model...")
            self.ai_detector = pipeline("text-classification", model=custom_model_dir)
        else:
            print("Initializing baseline HuggingFace ML model for AI detection...")
            self.ai_detector = pipeline("text-classification", model="roberta-base-openai-detector")
        # Common phrases frequently found in AI-generated text
        self.common_ai_phrases = [
            "it is important to note", "in conclusion", "furthermore",
            "moreover", "in today's world", "it is worth noting",
            "as a result", "in summary", "overall", "in this regard",
            "it should be noted", "consequently", "nevertheless",
            "significantly", "notably", "essentially", "in order to",
            "it can be concluded", "plays a crucial role",
            "it is essential", "in the context of", "comprehensive",
            "demonstrates", "facilitates", "utilizes", "underscores",
            "across various sectors", "pivotal role", "delves into"
        ]

    def calculate_perplexity(self, text):
        """
        Calculate text perplexity using bigram language model.
        Lower perplexity suggests more predictable (AI-like) text.
        """
        words = word_tokenize(text.lower())
        if len(words) < 3:
            return 0

        # Build bigram frequency distribution
        bigrams = list(zip(words[:-1], words[1:]))
        unigram_freq = FreqDist(words)
        bigram_freq = FreqDist(bigrams)

        log_prob_sum = 0
        count = 0

        for bigram in bigrams:
            bigram_count = bigram_freq[bigram]
            unigram_count = unigram_freq[bigram[0]]

            if unigram_count > 0 and bigram_count > 0:
                prob = bigram_count / unigram_count
                log_prob_sum += math.log2(prob)
                count += 1

        if count == 0:
            return 100

        avg_log_prob = log_prob_sum / count
        perplexity = 2 ** (-avg_log_prob)

        # Scale to 0-100 range for display
        return round(min(100, perplexity * 5), 2)

    def calculate_burstiness(self, text):
        """
        Calculate burstiness - the variation in sentence lengths.
        AI text tends to have lower burstiness (more uniform).
        """
        sentences = sent_tokenize(text)
        if len(sentences) < 2:
            return 0

        lengths = [len(word_tokenize(s)) for s in sentences]
        mean_length = np.mean(lengths)
        std_length = np.std(lengths)

        if mean_length == 0:
            return 0

        burstiness = (std_length / mean_length) * 50
        return round(min(100, burstiness), 2)

    def calculate_ai_probability(self, text):
        """
        Calculate probability that text is AI-generated using a local HuggingFace ML model.
        Truncates the text to 512 tokens to avoid exceeding max length constraints.
        """
        try:
            # Generate predictions. 'Fake' = AI generated, 'Real' = Human written.
            result = self.ai_detector(text, truncation=True, max_length=512)
            
            prediction = result[0]
            label = prediction['label']
            score = prediction['score'] * 100
            
            if label == "Fake":
                return round(score, 2)
            else:
                return round(100 - score, 2) # AI probability is inverse of Real probability
        except Exception as e:
            print(f"Error in ML local prediction: {str(e)}")
            return 50.0 # Fallback in case of an issue

    def get_readability_score(self, text):
        """Simple Flesch-Kincaid implementation for scoring."""
        sentences = sent_tokenize(text)
        words = word_tokenize(text)
        syllables = sum([self._count_syllables(w) for w in words])
        
        if not words or not sentences: return 0
        
        # Flesch Reading Ease
        score = 206.835 - (1.015 * (len(words)/len(sentences))) - (84.6 * (syllables/len(words)))
        return round(max(0, min(100, score)), 2)

    def _count_syllables(self, word):
        word = word.lower()
        count = 0
        vowels = "aeiouy"
        if word[0] in vowels:
            count += 1
        for index in range(1, len(word)):
            if word[index] in vowels and word[index - 1] not in vowels:
                count += 1
        if word.endswith("e"):
            count -= 1
        if count == 0:
            count += 1
        return count

    def analyze_bias(self, text):
        """
        Analyze text for potential bias or subjectivity.
        Flags non-neutral language that might suggest ethical concerns.
        """
        subjective_words = [
            "obviously", "clearly", "undoubtedly", "everyone knows",
            "stupid", "idiotic", "superior", "inferior", "best", "worst",
            "always", "never", "only", "perfect", "flawless", "problematic",
            "unfair", "biased", "evil", "good", "bad", "right", "wrong"
        ]
        
        words = word_tokenize(text.lower())
        bias_hits = [w for w in words if w in subjective_words]
        
        # Simple heuristic: more subjective words = higher bias score
        bias_score = min(100, (len(bias_hits) / max(len(words), 1)) * 500)
        
        return {
            "score": round(bias_score, 2),
            "flags": list(set(bias_hits))[:5],
            "verdict": "Neutral" if bias_score < 15 else "Slightly Biased" if bias_score < 30 else "Subjective/Biased"
        }

    def analyze(self, text):
        """
        Perform complete text analysis with Ethics & Bias detection.
        Returns dict with AI percentage, Human confidence, and detailed sections.
        """
        if not text or len(text.strip()) < 20:
            return {
                "error": "Text too short for meaningful analysis (min 20 chars)",
                "ai_probability": 0,
                "human_confidence": 0,
                "verdict": "Insufficient Data",
                "sections": []
            }

        ai_probability = self.calculate_ai_probability(text)
        perplexity = self.calculate_perplexity(text)
        burstiness = self.calculate_burstiness(text)
        readability = self.get_readability_score(text)
        bias_analysis = self.analyze_bias(text)
        
        # Human confidence is high when AI probability is low and burstiness is high
        human_confidence = max(0, 100 - ai_probability)
        if burstiness > 40:
            human_confidence = min(100, human_confidence + 10)
        
        # Determine verdict
        if ai_probability > 75:
            verdict = "Likely AI Generated"
        elif ai_probability > 50:
            verdict = "Potentially AI/Human Mixed"
        elif ai_probability > 25:
            verdict = "Likely Human with AI assistance"
        else:
            verdict = "Highly Likely Human Written"

        words = word_tokenize(text)
        sentences = sent_tokenize(text)

        # Create detailed sections as requested
        sections = [
            {
                "title": "Predictability (Perplexity)",
                "value": f"{100 - perplexity}%",
                "description": "Measures how 'safe' or predictable the word choice is. AI tends to be highly predictable.",
                "status": "High" if perplexity < 30 else "Low"
            },
            {
                "title": "Ethical Neutrality",
                "value": f"{100 - bias_analysis['score']}%",
                "description": "Detects subjective bias or polarizing language. High scores indicate neutral, objective text.",
                "status": bias_analysis['verdict']
            },
            {
                "title": "Structural Variety (Burstiness)",
                "value": f"{burstiness}%",
                "description": "Measures variation in sentence length and structure. Human writing is naturally 'bursty'.",
                "status": "Human-like" if burstiness > 40 else "AI-like"
            },
            {
                "title": "Readability Index",
                "value": f"{readability}/100",
                "description": "Calculates the complexity of sentences. AI often maintains high readability scores.",
                "status": "Standard" if 50 < readability < 80 else "Complex"
            }
        ]

        return {
            "ai_probability": ai_probability,
            "human_confidence": round(human_confidence, 2),
            "perplexity": perplexity,
            "burstiness": burstiness,
            "bias_score": bias_analysis['score'],
            "bias_verdict": bias_analysis['verdict'],
            "bias_flags": bias_analysis['flags'],
            "verdict": verdict,
            "word_count": len(words),
            "sentence_count": len(sentences),
            "sections": sections,
            "details": {
                "reading_ease": readability,
                "ai_percentage": ai_probability
            }
        }
