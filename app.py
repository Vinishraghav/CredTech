#!/usr/bin/env python3
"""
Unified launcher for CredTech.
Run:  python app.py
- Starts FastAPI backend at http://localhost:8000
- Serves frontend at http://localhost:3000
- Opens the browser
"""
import subprocess
import sys
import time
import webbrowser
from pathlib import Path

BACKEND_CWD = Path("backend")
FRONTEND_CWD = Path("frontend")


def start_backend(host: str = "127.0.0.1", port: int = 8000) -> subprocess.Popen:
    if not BACKEND_CWD.exists():
        print("❌ backend/ directory not found.")
        sys.exit(1)
    print(f"🚀 Starting backend on http://{host}:{port} ...")
    return subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "app.api:app",
            "--reload",
            "--host",
            host,
            "--port",
            str(port),
        ],
        cwd=str(BACKEND_CWD),
    )


def start_frontend(port: int = 3000) -> subprocess.Popen:
    if not FRONTEND_CWD.exists():
        print("❌ frontend/ directory not found.")
        sys.exit(1)
    print(f"🌐 Starting frontend on http://localhost:{port} ...")
    return subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port)],
        cwd=str(FRONTEND_CWD),
    )


def main():
    print("🏦 CredTech Launcher (app.py)")
    print("=" * 50)

    # Start services
    be = start_backend()
    time.sleep(2)  # small delay for backend to bind
    fe = start_frontend()

    print("\n🎉 Application is starting up!")
    print("📊 Frontend:  http://localhost:3000")
    print("🔧 Backend:   http://localhost:8000")
    print("📚 API Docs:  http://localhost:8000/docs")

    # Try opening browser
    try:
        webbrowser.open("http://localhost:3000")
    except Exception:
        pass

    print("\nPress Ctrl+C to stop both servers.")
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        for p in (fe, be):
            if p and p.poll() is None:
                p.terminate()
        print("✅ Stopped.")


if __name__ == "__main__":
    main()
