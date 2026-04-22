"""
VeriText AI - Devil's Advocate Module
=====================================
A critical-thinking sandbox that forces students to defend their arguments.
Takes an essay or argument and generates severe logical counter-arguments,
identifies logical fallacies, and points out confirmation bias.
"""

from typing import Dict
try:
    from transformers import pipeline
    import torch
    HAS_PIPELINE = True
except ImportError:
    HAS_PIPELINE = False

class DevilsAdvocate:
    def __init__(self):
        self.generator = None
        if HAS_PIPELINE:
            try:
                print("Loading Devil's Advocate Generative Engine (Qwen2.5-0.5B-Instruct) on MPS...")
                self.generator = pipeline(
                    "text-generation", 
                    model="Qwen/Qwen2.5-0.5B-Instruct", 
                    torch_dtype=torch.float16,
                    device="mps"
                )
            except Exception as e:
                print(f"Error loading Devil's Advocate LLM: {e}")

    def critique_argument(self, argument: str) -> Dict:
        if not argument or len(argument.strip()) < 20:
            return {
                "error": "Argument too short to critique. Provide a full paragraph."
            }

        if not self.generator:
            return {
                "critique": "The AI Generator is currently offline due to a missing dependency (Transformers/Torch) or memory error. Please check your system logs.",
                "fallacies": ["System Offline"]
            }

        system_prompt = """You are the Devil's Advocate. Your job is to aggressively (but politely) tear down the student's argument.
You must find gaps in their logic, identify potential confirmation bias, and present counter-arguments that they have not considered.
Do not agree with them. Force them to think critically. 
Structure your response clearly with brief, sharp points."""

        user_content = f"Student's Argument:\n{argument}\n\nCritique this argument ruthlessly."
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content}
        ]
        
        try:
            out = self.generator(
                messages, 
                max_new_tokens=400, 
                return_full_text=False,
                do_sample=True,
                temperature=0.7,
                top_p=0.9
            )
            critique_text = out[0]['generated_text']
        except Exception as e:
            critique_text = f"Error generating critique: {str(e)}"

        # Mocking fallacy extraction for speed
        fallacies = []
        lower_critique = critique_text.lower()
        if "straw man" in lower_critique: fallacies.append("Straw Man")
        if "bias" in lower_critique: fallacies.append("Confirmation Bias")
        if "correlation" in lower_critique: fallacies.append("Correlation vs Causation")
        if "generalization" in lower_critique: fallacies.append("Hasty Generalization")
        
        if not fallacies:
            fallacies = ["Unsubstantiated Claims", "Missing Counter-evidence"]

        return {
            "critique": critique_text,
            "fallacies": fallacies
        }
