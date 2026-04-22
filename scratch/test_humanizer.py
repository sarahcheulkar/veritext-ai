import sys
import os

# Add the backend directory to the path
sys.path.append(os.path.abspath('backend'))

from humanizer import TextHumanizer

humanizer = TextHumanizer()
text = "Furthermore, it is important to note that AI models utilize complex algorithms to demonstrate their capabilities. Consequently, much research is needed."
result = humanizer.humanize(text)
print(result)
