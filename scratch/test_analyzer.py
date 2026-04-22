import sys
import os

# Add the backend directory to the path so we can import modules
sys.path.append(os.path.abspath('backend'))

from text_analyzer import TextAnalyzer

analyzer = TextAnalyzer()
text = "This is a simple test to see if the analyzer works correctly without crashing."
result = analyzer.analyze(text)
print(result)
