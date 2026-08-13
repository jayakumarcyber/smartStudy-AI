import sqlite3

conn = sqlite3.connect("smartstudy.db")
cur = conn.cursor()

try:
    cur.execute("SELECT id, email, username, hashed_password, role, is_active, is_verified FROM users")
    users = cur.fetchall()
    print(f"Total users in DB: {len(users)}")
    for u in users:
        print(f"ID: {u[0]} | Email: {u[1]} | Username: {u[2]} | Hash: {u[3][:30]}...")
except Exception as e:
    print("Error querying users table:", e)

conn.close()
