"""
VeriText AI - Study Analytics Module
======================================
Tracks learning progress, study sessions, and performance metrics.

Features:
- Quiz and flashcard session recording
- Study streak tracking
- Weekly activity aggregation
- Topic mastery calculation
- Goal management (CRUD)
"""

import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional


class StudyAnalytics:
    """Manages study analytics, progress tracking, and goal management."""

    def __init__(self, data_file="study_data.json"):
        self.data_file = data_file
        self.data = self._load_data()

    def _load_data(self):
        """Load analytics data from persistent JSON file."""
        if os.path.exists(self.data_file):
            try:
                with open(self.data_file, 'r') as f:
                    return json.load(f)
            except (json.JSONDecodeError, IOError):
                pass

        # Initialize with default structure
        return {
            "quizzes": [],
            "flashcard_sessions": [],
            "analyses": [],
            "goals": [],
            "study_streak": 0,
            "last_study_date": None,
            "total_study_time": 0,
            "created_at": datetime.now().isoformat()
        }

    def _save_data(self):
        """Persist analytics data to JSON file."""
        try:
            with open(self.data_file, 'w') as f:
                json.dump(self.data, f, indent=2, default=str)
        except IOError as e:
            print(f"Error saving analytics data: {e}")

    # ---- Recording Methods ----

    def record_quiz(self, quiz_result: Dict):
        """Record a quiz attempt with score and metadata."""
        entry = {
            "timestamp": datetime.now().isoformat(),
            "score": quiz_result.get("score", 0),
            "total_questions": quiz_result.get("total_questions", 0),
            "correct_answers": quiz_result.get("correct_answers", 0),
            "difficulty": quiz_result.get("difficulty", "medium"),
            "topic": quiz_result.get("topic", "general")
        }
        self.data["quizzes"].append(entry)
        self._update_streak()
        self._save_data()
        return entry

    def record_flashcard_session(self, session: Dict):
        """Record a flashcard study session."""
        entry = {
            "timestamp": datetime.now().isoformat(),
            "cards_studied": session.get("cards_studied", 0),
            "cards_known": session.get("cards_known", 0),
            "topic": session.get("topic", "general"),
            "duration_minutes": session.get("duration_minutes", 0)
        }
        self.data["flashcard_sessions"].append(entry)
        self._update_streak()
        self._save_data()
        return entry

    def record_analysis(self, analysis_type: str):
        """Record a text analysis action."""
        entry = {
            "timestamp": datetime.now().isoformat(),
            "type": analysis_type
        }
        self.data["analyses"].append(entry)
        self._save_data()
        return entry

    # ---- Streak Tracking ----

    def _update_streak(self):
        """Update the consecutive study day streak."""
        today = datetime.now().date().isoformat()
        last_date = self.data.get("last_study_date")

        if last_date:
            try:
                last = datetime.fromisoformat(str(last_date)).date()
                diff = (datetime.now().date() - last).days

                if diff == 0:
                    pass  # Same day, no change
                elif diff == 1:
                    self.data["study_streak"] = (
                        self.data.get("study_streak", 0) + 1
                    )
                else:
                    self.data["study_streak"] = 1
            except (ValueError, TypeError):
                self.data["study_streak"] = 1
        else:
            self.data["study_streak"] = 1

        self.data["last_study_date"] = today

    # ---- Goal Management ----

    def add_goal(self, goal: Dict):
        """Add a new study goal."""
        entry = {
            "id": len(self.data["goals"]) + 1,
            "title": goal.get("title", "Untitled Goal"),
            "description": goal.get("description", ""),
            "target_date": goal.get("target_date", ""),
            "completed": False,
            "created_at": datetime.now().isoformat()
        }
        self.data["goals"].append(entry)
        self._save_data()
        return entry

    def complete_goal(self, goal_id: int):
        """Mark a study goal as completed."""
        for goal in self.data["goals"]:
            if goal["id"] == goal_id:
                goal["completed"] = True
                goal["completed_at"] = datetime.now().isoformat()
                self._save_data()
                return goal
        return None

    def delete_goal(self, goal_id: int):
        """Delete a study goal by ID."""
        self.data["goals"] = [
            g for g in self.data["goals"] if g["id"] != goal_id
        ]
        self._save_data()
        return {"deleted": goal_id}

    # ---- Analytics & Reporting ----

    def get_analytics(self):
        """
        Get comprehensive analytics dashboard data.
        Includes overview stats, weekly activity, topic mastery,
        goals, and recent activity.
        """
        quizzes = self.data.get("quizzes", [])
        flashcard_sessions = self.data.get("flashcard_sessions", [])

        # Quiz statistics
        total_quizzes = len(quizzes)
        avg_score = (
            sum(q["score"] for q in quizzes) / max(total_quizzes, 1)
        )
        total_questions = sum(q["total_questions"] for q in quizzes)
        total_correct = sum(q["correct_answers"] for q in quizzes)

        # Flashcard statistics
        total_sessions = len(flashcard_sessions)
        total_cards = sum(s["cards_studied"] for s in flashcard_sessions)

        # Compile weekly chart data
        weekly_data = self._get_weekly_data()

        # Calculate per-topic mastery
        topic_mastery = self._calculate_topic_mastery()

        return {
            "overview": {
                "quizzes_attempted": total_quizzes,
                "flashcards_studied": total_cards,
                "accuracy_rate": round(
                    (total_correct / max(total_questions, 1)) * 100, 1
                ),
                "study_streak": self.data.get("study_streak", 0),
                "avg_quiz_score": round(avg_score, 1),
                "total_study_sessions": total_quizzes + total_sessions,
                "analyses_performed": len(
                    self.data.get("analyses", [])
                )
            },
            "weekly_data": weekly_data,
            "topic_mastery": topic_mastery,
            "goals": self.data.get("goals", []),
            "recent_quizzes": quizzes[-5:] if quizzes else [],
            "recent_sessions": (
                flashcard_sessions[-5:] if flashcard_sessions else []
            )
        }

    def _get_weekly_data(self):
        """Aggregate study data for the past 7 days (for charts)."""
        today = datetime.now().date()
        weekly = []

        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_str = day.isoformat()
            day_name = day.strftime("%a")

            # Count quizzes on this day
            day_quizzes = [
                q for q in self.data.get("quizzes", [])
                if q["timestamp"][:10] == day_str
            ]

            # Count flashcard sessions on this day
            sessions_on_day = sum(
                1 for s in self.data.get("flashcard_sessions", [])
                if s["timestamp"][:10] == day_str
            )

            avg_score = 0
            if day_quizzes:
                avg_score = (
                    sum(q["score"] for q in day_quizzes) / len(day_quizzes)
                )

            weekly.append({
                "day": day_name,
                "date": day_str,
                "quizzes": len(day_quizzes),
                "flashcard_sessions": sessions_on_day,
                "avg_score": round(avg_score, 1),
                "total_activities": len(day_quizzes) + sessions_on_day
            })

        return weekly

    def _calculate_topic_mastery(self):
        """Calculate mastery percentage per topic from quiz history."""
        topics = {}

        for quiz in self.data.get("quizzes", []):
            topic = quiz.get("topic", "general")
            if topic not in topics:
                topics[topic] = {"scores": [], "attempts": 0}
            topics[topic]["scores"].append(quiz["score"])
            topics[topic]["attempts"] += 1

        mastery = []
        for topic, data in topics.items():
            avg = sum(data["scores"]) / len(data["scores"])
            mastery.append({
                "topic": topic,
                "mastery": round(avg, 1),
                "attempts": data["attempts"],
                "trend": (
                    "improving"
                    if len(data["scores"]) > 1
                    and data["scores"][-1] > data["scores"][0]
                    else "stable"
                )
            })

        return mastery
