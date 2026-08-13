import sqlite3
import json

conn = sqlite3.connect('smartstudy.db')
cur = conn.cursor()

cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [t[0] for t in cur.fetchall()]
print('Tables:', tables)

cur.execute('SELECT id, title, file_type, file_size, status, content_text, content_json FROM documents ORDER BY created_at DESC LIMIT 5')
rows = cur.fetchall()
print('\nDocuments:')
for r in rows:
    print(f'  id={str(r[0])[:8]}... title={r[1]}, type={r[2]}, size={r[3]}, status={r[4]}')
    text_len = len(r[5]) if r[5] else 0
    print(f'    content_text length: {text_len}')
    if r[6]:
        meta = json.loads(r[6]) if isinstance(r[6], str) else r[6]
        print(f'    meta keys: {list(meta.keys()) if meta else None}')

cur.execute('SELECT COUNT(*) FROM generated_content')
print('\nGenerated content count:', cur.fetchone()[0])

conn.close()
