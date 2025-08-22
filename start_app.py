#!/usr/bin/env python3
"""
Startup script for CredTech Credit Risk Intelligence Platform
"""
import subprocess
import sys
import os
import time
import webbrowser
from pathlib import Path

def install_dependencies():
    """Install required dependencies"""
    print("📦 Installing dependencies...")
    
    requirements_file = Path("backend/requirements.txt")
    if requirements_file.exists():
        try:
            subprocess.run([sys.executable, "-m", "pip", "install", "-r", str(requirements_file)], 
                         check=True, capture_output=True, text=True)
            print("✅ Dependencies installed successfully")
        except subprocess.CalledProcessError as e:
            print(f"⚠️  Warning: Some dependencies may have failed to install: {e}")
            # Install core dependencies manually
            core_deps = ["fastapi", "uvicorn[standard]", "yfinance", "pandas", "numpy", 
                        "scikit-learn", "requests", "feedparser", "vaderSentiment"]
            for dep in core_deps:
                try:
                    subprocess.run([sys.executable, "-m", "pip", "install", dep], 
                                 check=True, capture_output=True, text=True)
                except:
                    print(f"❌ Failed to install {dep}")

def start_backend():
    """Start the FastAPI backend server"""
    print("🚀 Starting backend server...")
    
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print("❌ Backend directory not found!")
        return None
    
    try:
        # Start uvicorn server
        process = subprocess.Popen([
            sys.executable, "-m", "uvicorn", 
            "app.api:app", 
            "--reload", 
            "--host", "0.0.0.0", 
            "--port", "8000"
        ], cwd=backend_dir)
        
        print("✅ Backend server starting on http://localhost:8000")
        return process
    except Exception as e:
        print(f"❌ Failed to start backend: {e}")
        return None

def start_frontend():
    """Start the frontend server"""
    print("🌐 Starting frontend server...")
    
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("❌ Frontend directory not found!")
        return None
    
    try:
        # Start simple HTTP server for frontend
        process = subprocess.Popen([
            sys.executable, "-m", "http.server", "3000"
        ], cwd=frontend_dir)
        
        print("✅ Frontend server starting on http://localhost:3000")
        return process
    except Exception as e:
        print(f"❌ Failed to start frontend: {e}")
        return None

def wait_for_server(url, timeout=30):
    """Wait for server to be ready"""
    import requests
    
    for i in range(timeout):
        try:
            response = requests.get(url, timeout=1)
            if response.status_code == 200:
                return True
        except:
            pass
        time.sleep(1)
    return False

def main():
    print("🏦 CredTech Credit Risk Intelligence Platform")
    print("=" * 50)
    
    # Install dependencies
    install_dependencies()
    
    # Start backend
    backend_process = start_backend()
    if not backend_process:
        print("❌ Cannot start application without backend")
        return
    
    # Wait a bit for backend to start
    print("⏳ Waiting for backend to initialize...")
    time.sleep(3)
    
    # Start frontend
    frontend_process = start_frontend()
    if not frontend_process:
        print("⚠️  Frontend failed to start, but you can open frontend/index.html directly")
    
    # Wait for servers to be ready
    print("⏳ Waiting for servers to be ready...")
    time.sleep(2)
    
    print("\n🎉 Application is ready!")
    print("📊 Frontend: http://localhost:3000")
    print("🔧 Backend API: http://localhost:8000")
    print("📚 API Docs: http://localhost:8000/docs")
    
    # Open browser
    try:
        webbrowser.open("http://localhost:3000")
        print("🌐 Opening browser...")
    except:
        print("⚠️  Could not open browser automatically")
    
    print("\n" + "=" * 50)
    print("Press Ctrl+C to stop the servers")
    print("=" * 50)
    
    try:
        # Keep the script running
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n🛑 Shutting down servers...")
        
        if backend_process:
            backend_process.terminate()
        if frontend_process:
            frontend_process.terminate()
        
        print("✅ Servers stopped")

if __name__ == "__main__":
    main()
