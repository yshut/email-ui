"""
Create a default email user directly in the SQLite database.
Run this while the backend is stopped (or it will be locked).
"""
import sqlite3
import os

# Try to import bcrypt; fall back to a placeholder hash if not installed
try:
    import bcrypt
    HAS_BCRYPT = True
except ImportError:
    HAS_BCRYPT = False

BASE = r"c:\Users\yshut\Desktop\文档\邮箱服务器"
DB_PATH = os.path.join(BASE, "server", "data", "mailserver.db")

EMAIL = "admin@localhost"
USERNAME = "admin"
DOMAIN = "localhost"
PASSWORD = "123456"
DISPLAY_NAME = "Admin"
PASSWORD_HASH_ROUNDS = 12

def make_hash(password: str) -> str:
    if HAS_BCRYPT:
        return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=PASSWORD_HASH_ROUNDS)).decode()
    else:
        import subprocess
        result = subprocess.run(
            ["node", "-e",
             f"const b=require('bcrypt'); b.hash('{password}', {PASSWORD_HASH_ROUNDS}).then(h=>console.log(h))"],
            capture_output=True, text=True, cwd=os.path.join(BASE, "server")
        )
        if result.returncode == 0:
            return result.stdout.strip()
        raise RuntimeError("bcrypt not available in Python or Node")

def main():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        print("Make sure the backend has been started at least once to create the DB.")
        return

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Insert domain if not exists
    cur.execute("SELECT 1 FROM domains WHERE domain = ?", (DOMAIN,))
    if not cur.fetchone():
        cur.execute(
            "INSERT INTO domains (domain, is_verified, is_active, created_at) VALUES (?, 1, 1, ?)",
            (DOMAIN, 1234567890000)
        )
        print(f"Created domain: {DOMAIN}")
    else:
        print(f"Domain already exists: {DOMAIN}")

    # Check if user already exists
    cur.execute("SELECT id FROM users WHERE email = ?", (EMAIL,))
    if cur.fetchone():
        print(f"User already exists: {EMAIL}")
    else:
        pw_hash = make_hash(PASSWORD)
        cur.execute(
            "INSERT INTO users (email, username, domain, password_hash, display_name, is_active, created_at) "
            "VALUES (?, ?, ?, ?, ?, 1, ?)",
            (EMAIL, USERNAME, DOMAIN, pw_hash, DISPLAY_NAME, 1234567890000)
        )
        print(f"Created user: {EMAIL} / {PASSWORD}")

    conn.commit()
    conn.close()
    print("Done.")

if __name__ == "__main__":
    main()
