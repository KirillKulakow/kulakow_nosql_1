import os
import sys
import subprocess
import argparse
from dotenv import load_dotenv

load_dotenv()


def parse_args():
    parser = argparse.ArgumentParser(
        description="Run a mongosh script from a project folder."
    )
    parser.add_argument(
        "--folder",
        default="scripts",
        help="Folder relative to project root (default: scripts)",
    )
    parser.add_argument(
        "--file",
        required=True,
        help="Script name with or without .js extension",
    )
    return parser.parse_args()


def main():
    args = parse_args()

    root_dir = os.path.dirname(os.path.abspath(__file__))
    script_name = args.file.removesuffix(".js")
    js_path = os.path.join(root_dir, args.folder, f"{script_name}.js")

    if not os.path.exists(js_path):
        print(f"Script {script_name} not found in {args.folder}")
        sys.exit(1)

    print(f"Running script {script_name} in {args.folder}")

    subprocess.run(
        ["mongosh", os.environ["MONGO_URI"], "--file", js_path],
        check=True,
        stdout=sys.stdout,
        stderr=sys.stderr,
    )


if __name__ == "__main__":
    main()
