from locust import HttpUser, task, between, constant
import random
import json


class SmartStudyUser(HttpUser):
    wait_time = between(1, 5)
    token = None

    def on_start(self):
        response = self.client.post(
            "/api/v1/auth/login",
            json={"email": "student@smartstudy.ai", "password": "Student123!"},
        )
        if response.status_code == 200:
            data = response.json()
            self.token = data.get("access_token")
            self.client.headers.update({"Authorization": f"Bearer {self.token}"})

    @task(3)
    def view_dashboard(self):
        self.client.get("/api/v1/analytics/dashboard", name="Dashboard")

    @task(2)
    def view_notes(self):
        self.client.get("/api/v1/notes", name="List Notes")

    @task(1)
    def create_note(self):
        self.client.post(
            "/api/v1/notes",
            json={
                "title": f"Load Test Note {random.randint(1, 10000)}",
                "content": "This is a test note created during load testing.",
                "subject": "Testing",
            },
            name="Create Note",
        )

    @task(2)
    def send_chat(self):
        self.client.post(
            "/api/v1/chat",
            json={"message": "Explain Newton's laws of motion", "session_id": None},
            name="AI Chat",
        )

    @task(1)
    def generate_quiz(self):
        self.client.post(
            "/api/v1/quiz/generate",
            json={
                "topic": "Physics",
                "num_questions": 5,
                "difficulty": "medium",
            },
            name="Generate Quiz",
        )

    @task(1)
    def view_flashcards(self):
        self.client.get("/api/v1/flashcards", name="List Flashcards")

    @task(1)
    def search_content(self):
        self.client.get(
            "/api/v1/search",
            params={"query": random.choice(["physics", "math", "biology", "chemistry"])},
            name="Search",
        )

    @task(1)
    def learning_path(self):
        self.client.post(
            "/api/v1/learning-path",
            json={
                "goal": "Master Python programming",
                "subjects": "Computer Science",
                "available_time": 10,
                "learning_style": "visual",
                "num_milestones": 4,
            },
            name="Learning Path",
        )

    @task(2)
    def get_achievements(self):
        self.client.get("/api/v1/gamification/achievements", name="Achievements")

    @task(1)
    def record_study(self):
        self.client.post("/api/v1/gamification/study-activity", name="Study Activity")

    @task(1)
    def get_next_topics(self):
        self.client.get("/api/v1/next-topics", name="Next Topics")


class AuthUser(HttpUser):
    wait_time = between(2, 5)

    @task
    def login_attempt(self):
        self.client.post(
            "/api/v1/auth/login",
            json={
                "email": f"user{random.randint(1, 100)}@test.com",
                "password": "TestPass123!",
            },
            name="Login Attempt",
        )


class HealthCheck(HttpUser):
    wait_time = constant(5)

    @task
    def health(self):
        self.client.get("/health", name="Health Check")
