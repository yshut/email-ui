import subprocess
import os
import time

BASE = r"c:\Users\yshut\Desktop\文档\邮箱服务器"
BACKEND_DIR = os.path.join(BASE, "server")
FRONTEND_DIR = BASE


def kill_port(port):
    try:
        subprocess.run(
            ["powershell", "-NoProfile", "-Command",
             f"Get-NetTCPConnection -LocalPort {port} -ErrorAction SilentlyContinue | "
             f"ForEach-Object {{ Stop-Process -Id $_.OwningProcess -Force }}"],
            capture_output=True, check=False
        )
        print(f"  Killed port {port}")
    except Exception:
        pass


def start_server(name, cmd, cwd, wait=20):
    print(f"\n{'=' * 40}")
    print(f"  Starting {name}...")
    print(f"{'=' * 40}")
    p = subprocess.Popen(
        cmd,
        shell=True,
        cwd=cwd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        encoding="utf-8",
        errors="replace",
    )
    deadline = time.time() + wait
    while time.time() <= deadline:
        line = p.stdout.readline()
        if line:
            print(line.rstrip())
            # Stop waiting once the server signals it's ready
            if "localhost" in line or "started" in line.lower() or "ready" in line.lower():
                break
        if p.poll() is not None:
            break
        time.sleep(0.3)
    return p


print("=" * 50)
print("  Stopping existing servers...")
print("=" * 50)
kill_port(3000)
kill_port(5173)
time.sleep(1)

print("\n  Installing dependencies...")
subprocess.run("npm install", shell=True, cwd=BACKEND_DIR, capture_output=True, check=False)
subprocess.run("npm install", shell=True, cwd=FRONTEND_DIR, capture_output=True, check=False)

backend = start_server("Backend", "npm run dev", BACKEND_DIR)
time.sleep(2)
frontend = start_server("Frontend", "npm run dev", FRONTEND_DIR, wait=25)

print("\n  Both servers are running!")
print("  Backend:  http://localhost:3000")
print("  Frontend: http://localhost:5173")
print("\n  Press Ctrl+C to stop all servers.\n")

try:
    while True:
        time.sleep(3)
        if backend.poll() is not None:
            print("\n  Backend died! Restarting...")
            backend = start_server("Backend", "npm run dev", BACKEND_DIR)
        if frontend.poll() is not None:
            print("\n  Frontend died! Restarting...")
            frontend = start_server("Frontend", "npm run dev", FRONTEND_DIR, wait=25)
except KeyboardInterrupt:
    print("\n\n  Stopping servers...")
    backend.terminate()
    frontend.terminate()
    kill_port(3000)
    kill_port(5173)
    print("  Done.")
