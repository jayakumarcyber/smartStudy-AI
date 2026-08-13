import requests
import json
import time

OLLAMA_URL = "http://127.0.0.1:11434"

def test_ollama():
    print(f"--- 1. Testing Ollama tags at {OLLAMA_URL}/api/tags ---")
    try:
        r_tags = requests.get(f"{OLLAMA_URL}/api/tags", timeout=5)
        print(f"Status Code: {r_tags.status_code}")
        print(f"Response: {r_tags.json()}")
        models = [m.get("name") for m in r_tags.json().get("models", [])]
        print(f"Available Models: {models}")
    except Exception as e:
        print(f"ERROR connecting to tags: {e}")
        return

    model_name = models[0] if models else "llama3.2"
    print(f"\n--- 2. Testing Ollama generate at {OLLAMA_URL}/api/generate with model '{model_name}' ---")
    try:
        payload = {
            "model": model_name,
            "prompt": "Hello! Reply with 'OLLAMA_WORKING'.",
            "stream": False
        }
        r_gen = requests.post(f"{OLLAMA_URL}/api/generate", json=payload, timeout=30)
        print(f"Status Code: {r_gen.status_code}")
        print(f"Response Text: {r_gen.json().get('response')}")
    except Exception as e:
        print(f"ERROR connecting to generate: {e}")

    print(f"\n--- 3. Testing Ollama chat at {OLLAMA_URL}/api/chat with model '{model_name}' ---")
    try:
        payload = {
            "model": model_name,
            "messages": [{"role": "user", "content": "Say hello in 3 words."}],
            "stream": False
        }
        r_chat = requests.post(f"{OLLAMA_URL}/api/chat", json=payload, timeout=30)
        print(f"Status Code: {r_chat.status_code}")
        print(f"Chat Response: {r_chat.json().get('message', {}).get('content')}")
    except Exception as e:
        print(f"ERROR connecting to chat: {e}")

if __name__ == "__main__":
    test_ollama()
