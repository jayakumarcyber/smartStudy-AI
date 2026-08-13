import requests

BASE_URL = "http://127.0.0.1:8000"

def test_summary():
    reg = requests.post(f"{BASE_URL}/api/v1/auth/register", json={
        "email": "test_sum_fast@example.com",
        "username": "test_sum_fast",
        "password": "Password123!",
        "full_name": "Test User",
        "role": "student"
    })
    login = requests.post(f"{BASE_URL}/api/v1/auth/login", json={
        "email": "test_sum_fast@example.com",
        "password": "Password123!"
    })
    token = login.json().get("access_token") or login.json().get("tokens", {}).get("access_token")
    headers = {"Authorization": f"Bearer {token}"}

    pdf_content = b"%PDF-1.4 ... Mitochondria is known as the powerhouse of the cell. It generates ATP energy."
    files = {"file": ("biology_cell_structure.pdf", pdf_content, "application/pdf")}
    data = {"title": "Biology Cell Structure Notes"}
    r_up = requests.post(f"{BASE_URL}/api/v1/files/upload", headers=headers, files=files, data=data)
    note_id = r_up.json().get("id")

    print(f"Uploaded note_id: {note_id}")
    print("Sending /api/v1/ai/summary request...")
    r_sum = requests.post(f"{BASE_URL}/api/v1/ai/summary", headers=headers, json={"note_id": note_id, "style": "brief"}, timeout=15)
    print(f"Status Code: {r_sum.status_code}")
    print(f"Summary Text: {r_sum.json().get('data', {}).get('text')}")

if __name__ == "__main__":
    test_summary()
