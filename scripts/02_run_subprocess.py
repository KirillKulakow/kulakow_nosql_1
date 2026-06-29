import os
import subprocess
from dotenv import load_dotenv

load_dotenv()

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
JS_PATH = os.path.join(SCRIPT_DIR, "02_transform.js")

subprocess.run(
    ["mongosh", os.environ["MONGO_URI"], "--file", JS_PATH],
    check=True,
)