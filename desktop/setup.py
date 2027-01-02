"""Set up a self-contained test folder using the user's Windows Python."""

import subprocess
import sys
import traceback
import venv
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ENV = ROOT / ".radreview-venv"
APP = ROOT
LOG = ROOT / "RadReview-test.log"


def setup():
    with LOG.open("w", encoding="utf-8") as log:
        try:
            print("Python", sys.version, file=log, flush=True)
            python = ENV / "Scripts" / "python.exe"
            probe = "import sys, pip; sys.exit(sys.version_info[:2] != %r)" % (sys.version_info[:2],)
            try:
                ready = subprocess.run(
                    [python, "-I", "-c", probe], stdout=log, stderr=log
                ).returncode == 0
            except OSError:
                ready = False
            if not ready or not python.with_name("pythonw.exe").exists():
                print("Creating the private Python environment...", flush=True)
                if ENV.exists():
                    from uuid import uuid4
                    ENV.rename(ROOT / f".radreview-venv-backup-{uuid4().hex}")
                venv.EnvBuilder(with_pip=True).create(ENV)
            print(
                "Installing the app dependencies. The first download is about 240 MB.",
                flush=True,
            )
            subprocess.run(
                [
                    python,
                    "-I",
                    "-m",
                    "pip",
                    "install",
                    "--only-binary=:all:",
                    "--disable-pip-version-check",
                    "-r",
                    APP / "requirements.txt",
                ],
                stdout=log,
                stderr=subprocess.STDOUT,
                check=True,
            )
            print(
                "Testing with a temporary demo account. A few windows will open and close.",
                flush=True,
            )
            for args in (["-m", "unittest", "discover", "-v"], ["smoke.py"]):
                subprocess.run(
                    [python, "-E", "-s", "-X", "utf8", *args],
                    cwd=APP,
                    stdout=log,
                    stderr=subprocess.STDOUT,
                    check=True,
                    timeout=100,
                )
            print("Passed. Opening Rad Review.", flush=True)
        except Exception:
            traceback.print_exc(file=log)
            raise


if __name__ == "__main__":
    setup()
