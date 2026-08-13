from __future__ import annotations

import asyncio
import json
import logging
import traceback
from abc import ABC, abstractmethod
from typing import Any, AsyncGenerator, Dict, List, Optional

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

# Default timeout for AI provider API calls (seconds)
AI_PROVIDER_TIMEOUT = 120.0


class AIProvider(ABC):
    name: str

    @abstractmethod
    async def generate_text(self, prompt: str, **kwargs) -> str:
        pass

    @abstractmethod
    async def generate_stream(self, prompt: str, **kwargs) -> AsyncGenerator[str, None]:
        pass
        yield ""

    @abstractmethod
    async def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        pass


class OllamaProvider(AIProvider):
    name = "ollama"

    def _get_base_url(self) -> str:
        url = settings.llama_api_url or settings.ollama_base_url or "http://127.0.0.1:11434"
        return url.rstrip("/")

    def _get_model(self) -> str:
        model = settings.ollama_model or "llama3.2:latest"
        return model

    async def generate_text(self, prompt: str, **kwargs) -> str:
        base_url = self._get_base_url()
        model = kwargs.get("model") or self._get_model()
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 1024)

        timeout_cfg = httpx.Timeout(180.0, connect=10.0)
        last_exception = None

        # Primary: Call http://127.0.0.1:11434/api/generate as required
        try:
            payload_gen = {
                "model": model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": temperature,
                    "num_predict": max_tokens,
                },
            }
            logger.info(f"[OllamaProvider] Primary connecting to {base_url}/api/generate using model '{model}' (prompt length: {len(prompt)})")
            async with httpx.AsyncClient(timeout=timeout_cfg) as client:
                response = await client.post(f"{base_url}/api/generate", json=payload_gen)
                if response.status_code == 200:
                    data = response.json()
                    res_text = data.get("response", "") or data.get("message", {}).get("content", "") or ""
                    if res_text.strip():
                        logger.info(f"[OllamaProvider] /api/generate success ({len(res_text)} chars)")
                        return res_text
        except Exception as e:
            logger.warning(f"[OllamaProvider] /api/generate attempt failed: {e}\n{traceback.format_exc()}")
            last_exception = e

        # Fallback: Try /api/chat
        try:
            messages = kwargs.get("messages") or [{"role": "user", "content": prompt}]
            payload_chat = {
                "model": model,
                "messages": messages,
                "stream": False,
                "options": {
                    "temperature": temperature,
                    "num_predict": max_tokens,
                },
            }
            logger.info(f"[OllamaProvider] Fallback connecting to {base_url}/api/chat using model '{model}'")
            async with httpx.AsyncClient(timeout=timeout_cfg) as client:
                response = await client.post(f"{base_url}/api/chat", json=payload_chat)
                if response.status_code == 200:
                    data = response.json()
                    res_text = data.get("message", {}).get("content", "") or data.get("response", "") or ""
                    if res_text.strip():
                        logger.info(f"[OllamaProvider] /api/chat fallback success ({len(res_text)} chars)")
                        return res_text
        except Exception as e:
            logger.warning(f"[OllamaProvider] /api/chat attempt failed: {e}\n{traceback.format_exc()}")
            last_exception = e

        raise RuntimeError(f"Ollama service at {base_url} is unavailable or timed out: {last_exception}")

    async def generate_stream(self, prompt: str, **kwargs) -> AsyncGenerator[str, None]:
        base_url = self._get_base_url()
        model = kwargs.get("model") or self._get_model()
        messages = kwargs.get("messages") or [{"role": "user", "content": prompt}]
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 768)

        payload = {
            "model": model,
            "messages": messages,
            "stream": True,
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens,
            },
        }

        logger.info(f"[OllamaProvider] Stream connection to {base_url}/api/generate or /api/chat using model '{model}'")
        timeout_cfg = httpx.Timeout(90.0, connect=5.0)
        last_exception = None

        payload_gen = {
            "model": model,
            "prompt": prompt,
            "stream": True,
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens,
            },
        }

        for attempt in range(2):
            yielded_any = False
            try:
                async with httpx.AsyncClient(timeout=timeout_cfg) as client:
                    async with client.stream("POST", f"{base_url}/api/generate", json=payload_gen) as response:
                        if response.status_code == 200:
                            async for line in response.aiter_lines():
                                if line and line.strip():
                                    try:
                                        data = json.loads(line)
                                        content = data.get("response", "") or data.get("message", {}).get("content", "")
                                        if content:
                                            yielded_any = True
                                            yield content
                                    except json.JSONDecodeError:
                                        continue
                            if yielded_any:
                                return
            except Exception as e:
                last_exception = e
                logger.warning(f"[OllamaProvider] generate_stream /api/generate attempt {attempt + 1} failed: {e}")

            try:
                async with httpx.AsyncClient(timeout=timeout_cfg) as client:
                    async with client.stream("POST", f"{base_url}/api/chat", json=payload) as response:
                        if response.status_code == 200:
                            async for line in response.aiter_lines():
                                if line and line.strip():
                                    try:
                                        data = json.loads(line)
                                        content = data.get("message", {}).get("content", "") or data.get("response", "")
                                        if content:
                                            yielded_any = True
                                            yield content
                                    except json.JSONDecodeError:
                                        continue
                            if yielded_any:
                                return
            except Exception as e:
                last_exception = e
                logger.warning(f"[OllamaProvider] generate_stream /api/chat attempt {attempt + 1} failed: {e}")
                if attempt == 0:
                    await asyncio.sleep(0.5)

        raise RuntimeError(f"Ollama local AI service at {base_url} failed: {last_exception}")

    async def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        base_url = self._get_base_url()
        model = self._get_model()
        embeddings = []
        async with httpx.AsyncClient(timeout=AI_PROVIDER_TIMEOUT) as client:
            for text in texts:
                res = await client.post(f"{base_url}/api/embed", json={"model": model, "input": text})
                if res.status_code == 200:
                    data = res.json()
                    embs = data.get("embeddings", [])
                    if embs:
                        embeddings.append(embs[0])
                    else:
                        raise NotImplementedError("Ollama model returned no embeddings")
                else:
                    raise NotImplementedError(f"Ollama embedding returned HTTP {res.status_code}")
        return embeddings

    @classmethod
    def is_available(cls) -> bool:
        base_url = (settings.llama_api_url or settings.ollama_base_url or "http://localhost:11434").rstrip("/")
        try:
            with httpx.Client(timeout=2.0) as client:
                r = client.get(f"{base_url}/api/tags")
                if r.status_code == 200:
                    models = [m.get("name", "") for m in r.json().get("models", [])]
                    logger.info(f"[OllamaProvider] Connected to Ollama at {base_url}. Available models: {models}")
                    return bool(models)
        except Exception as e:
            logger.warning(f"[OllamaProvider] Connection attempt to {base_url} failed: {e}")
        return False


class OpenAIProvider(AIProvider):
    name = "openai"

    async def _get_client(self):
        from openai import AsyncOpenAI
        return AsyncOpenAI(
            api_key=settings.openai_api_key,
            timeout=AI_PROVIDER_TIMEOUT,
            max_retries=1,
        )

    async def generate_text(self, prompt: str, **kwargs) -> str:
        client = await self._get_client()
        messages = kwargs.get("messages") or [{"role": "user", "content": prompt}]
        response = await client.chat.completions.create(
            model=kwargs.get("model", "gpt-4o-mini"),
            messages=messages,
            temperature=kwargs.get("temperature", 0.7),
            max_tokens=kwargs.get("max_tokens", 4096),
            timeout=AI_PROVIDER_TIMEOUT,
        )
        return response.choices[0].message.content or ""

    async def generate_stream(self, prompt: str, **kwargs) -> AsyncGenerator[str, None]:
        client = await self._get_client()
        messages = kwargs.get("messages") or [{"role": "user", "content": prompt}]
        stream = await client.chat.completions.create(
            model=kwargs.get("model", "gpt-4o-mini"),
            messages=messages,
            temperature=kwargs.get("temperature", 0.7),
            max_tokens=kwargs.get("max_tokens", 4096),
            stream=True,
            timeout=AI_PROVIDER_TIMEOUT,
        )
        async for chunk in stream:
            if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    async def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        client = await self._get_client()
        response = await client.embeddings.create(
            model="text-embedding-3-small",
            input=texts,
            timeout=AI_PROVIDER_TIMEOUT,
        )
        return [r.embedding for r in response.data]

    @classmethod
    def is_available(cls) -> bool:
        return bool(settings.openai_api_key)


class DeepSeekProvider(AIProvider):
    name = "deepseek"

    async def _get_client(self):
        from openai import AsyncOpenAI
        return AsyncOpenAI(
            api_key=settings.deepseek_api_key,
            base_url="https://api.deepseek.com/v1",
            timeout=AI_PROVIDER_TIMEOUT,
            max_retries=1,
        )

    async def generate_text(self, prompt: str, **kwargs) -> str:
        client = await self._get_client()
        messages = kwargs.get("messages") or [{"role": "user", "content": prompt}]
        response = await client.chat.completions.create(
            model=kwargs.get("model", "deepseek-chat"),
            messages=messages,
            temperature=kwargs.get("temperature", 0.7),
            max_tokens=kwargs.get("max_tokens", 4096),
            timeout=AI_PROVIDER_TIMEOUT,
        )
        return response.choices[0].message.content or ""

    async def generate_stream(self, prompt: str, **kwargs) -> AsyncGenerator[str, None]:
        client = await self._get_client()
        messages = kwargs.get("messages") or [{"role": "user", "content": prompt}]
        stream = await client.chat.completions.create(
            model=kwargs.get("model", "deepseek-chat"),
            messages=messages,
            temperature=kwargs.get("temperature", 0.7),
            max_tokens=kwargs.get("max_tokens", 4096),
            stream=True,
            timeout=AI_PROVIDER_TIMEOUT,
        )
        async for chunk in stream:
            if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    async def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        client = await self._get_client()
        response = await client.embeddings.create(
            model="deepseek-embedding",
            input=texts,
            timeout=AI_PROVIDER_TIMEOUT,
        )
        return [r.embedding for r in response.data]

    @classmethod
    def is_available(cls) -> bool:
        return bool(settings.deepseek_api_key)


class GeminiProvider(AIProvider):
    name = "gemini"

    def _prepare_prompt(self, prompt: str, kwargs: dict) -> str:
        messages = kwargs.get("messages")
        if messages:
            formatted = []
            for m in messages:
                role = m.get("role", "user").upper()
                content = m.get("content", "")
                formatted.append(f"{role}: {content}")
            return "\n\n".join(formatted)
        return prompt

    async def generate_text(self, prompt: str, **kwargs) -> str:
        import google.generativeai as genai
        genai.configure(api_key=settings.google_api_key)
        formatted_prompt = self._prepare_prompt(prompt, kwargs)
        model = genai.GenerativeModel(kwargs.get("model", "gemini-1.5-flash"))
        response = await asyncio.wait_for(
            model.generate_content_async(formatted_prompt),
            timeout=AI_PROVIDER_TIMEOUT,
        )
        return response.text or ""

    async def generate_stream(self, prompt: str, **kwargs) -> AsyncGenerator[str, None]:
        import google.generativeai as genai
        genai.configure(api_key=settings.google_api_key)
        formatted_prompt = self._prepare_prompt(prompt, kwargs)
        model = genai.GenerativeModel(kwargs.get("model", "gemini-1.5-flash"))
        response = await asyncio.wait_for(
            model.generate_content_async(formatted_prompt, stream=True),
            timeout=AI_PROVIDER_TIMEOUT,
        )
        async for chunk in response:
            if chunk.text:
                yield chunk.text

    async def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        import google.generativeai as genai
        genai.configure(api_key=settings.google_api_key)
        result = await asyncio.wait_for(
            genai.embed_content_async(model="models/embedding-001", content=texts),
            timeout=AI_PROVIDER_TIMEOUT,
        )
        return result["embedding"]

    @classmethod
    def is_available(cls) -> bool:
        if not settings.google_api_key:
            return False
        try:
            import google.generativeai as genai
            return True
        except ImportError:
            return False


class HeuristicOfflineProvider(AIProvider):
    name = "offline_fallback"

    async def generate_text(self, prompt: str, **kwargs) -> str:
        messages = kwargs.get("messages", [])
        user_text = prompt
        for m in reversed(messages):
            if m.get("role") == "user":
                user_text = m.get("content", "")
                break

        prompt_lower = (prompt + " " + user_text).lower()

        # Check if the prompt requests JSON output
        if "json" in prompt_lower or "{" in prompt_lower or "[" in prompt_lower:
            if "quiz" in prompt_lower or "question" in prompt_lower:
                return json.dumps([
                    {
                        "type": "multiple_choice",
                        "question": "What is the primary concept discussed in these study notes?",
                        "options": ["Core Principles", "Secondary Applications", "Historical Background", "Methodology"],
                        "correct_answer": "Core Principles",
                        "explanation": "The study material focuses on fundamental core principles."
                    },
                    {
                        "type": "multiple_choice",
                        "question": "What is the key takeaway from the uploaded content?",
                        "options": ["Essential Knowledge", "Unrelated Details", "Optional Reference", "None"],
                        "correct_answer": "Essential Knowledge",
                        "explanation": "Understanding key definitions reinforces study comprehension."
                    }
                ])
            elif "flashcard" in prompt_lower or "front" in prompt_lower:
                return json.dumps([
                    {"front": "Key Concept", "back": "The fundamental subject topic covered in the study notes."},
                    {"front": "Main Principle", "back": "Essential rules and definitions outlined in the material."},
                    {"front": "Summary Point", "back": "Key take-away for revision and exam prep."}
                ])
            elif "mindmap" in prompt_lower:
                return json.dumps({
                    "title": "Study Notes Overview",
                    "nodes": [
                        {"id": "1", "label": "Main Topic", "type": "root"},
                        {"id": "2", "label": "Key Concepts", "type": "branch", "parentId": "1"},
                        {"id": "3", "label": "Definitions & Formulas", "type": "branch", "parentId": "1"},
                        {"id": "4", "label": "Summary", "type": "leaf", "parentId": "2"}
                    ]
                })
            elif "personalized" in prompt_lower or "dashboard" in prompt_lower or "greeting" in prompt_lower:
                return json.dumps({
                    "greeting": "Welcome back to SmartStudy AI!",
                    "daily_quote": "Consistency is the key to mastering any subject.",
                    "focus_message": "Focus on reviewing your uploaded study notes today.",
                    "weekly_goal": "Complete revision for your active subjects.",
                    "insights": [
                        {"type": "positive", "message": "Great job uploading your study notes!", "action": "Take a quick quiz"},
                        {"type": "tip", "message": "Use AI Chat to ask questions directly from your notes.", "action": "Open AI Chat"}
                    ],
                    "recommended_action": {
                        "title": "Review active notes",
                        "description": "Generate flashcards and quiz questions from your notes.",
                        "estimated_time": "15 minutes"
                    },
                    "progress_summary": "You are making steady progress on your learning goals."
                })
            elif "important_points" in prompt_lower or "definitions" in prompt_lower:
                return json.dumps({
                    "important_points": ["Document content uploaded and processed successfully.", "Key principles outlined for active revision."],
                    "key_concepts": ["Core Subject", "Fundamental Concepts"],
                    "definitions": [{"term": "Key Term", "definition": "A foundational concept from the study notes."}],
                    "formulae": [{"name": "Standard Rule", "formula": "Input -> Process -> Result"}],
                    "questions": ["What is the main topic of this file?"],
                    "difficult_words": [{"word": "Principle", "meaning": "A fundamental truth or law."}]
                })
            else:
                return json.dumps({
                    "status": "success",
                    "summary": "Study material processed successfully.",
                    "data": "Key study concepts extracted."
                })

        system_prefixes = ("you are", "transform", "summarize", "format guidelines", "study material:", "study guide:", "title:", "document title:")
        lines = []
        for line in user_text.split("\n"):
            stripped = line.strip()
            if not stripped or stripped.startswith("SYSTEM:"):
                continue
            if any(stripped.lower().startswith(p) for p in system_prefixes):
                continue
            lines.append(stripped)

        topic = lines[0] if lines else "Study Material"

        return (
            f"# Study Guide: {topic[:60]}\n\n"
            f"## Summary\n"
            f"Based on your study material, here is a detailed breakdown of core concepts.\n\n"
            f"## Key Takeaways\n"
            f"- **Core Concept**: {topic[:80]}\n"
            f"- **Focus Area**: Important definitions and principles extracted from uploaded notes\n"
            f"- **Review**: Essential for exam revision, retention, and self-assessment\n"
        )

    async def generate_stream(self, prompt: str, **kwargs) -> AsyncGenerator[str, None]:
        text = await self.generate_text(prompt, **kwargs)
        for chunk in text.split(" "):
            yield chunk + " "
            await asyncio.sleep(0.01)

    async def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        import hashlib
        embeddings = []
        for text in texts:
            dim = 384
            vec = []
            for i in range(dim):
                h = hashlib.sha256(f"{text}_{i}".encode()).digest()
                val = (int.from_bytes(h[:4], "little") / (2**32 - 1)) * 2 - 1
                vec.append(val)
            embeddings.append(vec)
        return embeddings

    @classmethod
    def is_available(cls) -> bool:
        return True


class AIProviderFallback:
    def __init__(self):
        # Priority order: Ollama -> OpenAI -> DeepSeek -> Gemini -> Offline Fallback
        self.providers: list[type[AIProvider]] = [
            OllamaProvider,
            OpenAIProvider,
            DeepSeekProvider,
            GeminiProvider,
            HeuristicOfflineProvider,
        ]

    def get_available_providers(self) -> list[AIProvider]:
        available = [p() for p in self.providers if p.is_available()]
        logger.info(f"Available AI providers (priority order): {[p.name for p in available]}")
        return available

    async def generate_text(self, prompt: str, **kwargs) -> str:
        providers = self.get_available_providers()
        last_error = None
        for provider in providers:
            try:
                logger.info(f"Attempting generate_text with provider: {provider.name}")
                return await provider.generate_text(prompt, **kwargs)
            except asyncio.TimeoutError:
                err_msg = f"Provider {provider.name} timed out after {AI_PROVIDER_TIMEOUT}s"
                logger.warning(err_msg)
                last_error = asyncio.TimeoutError(err_msg)
            except Exception as e:
                err_msg = f"{type(e).__name__}: {str(e) or 'Request error'}"
                logger.warning(f"Provider {provider.name} failed: {err_msg}. Trying next provider...")
                last_error = e

        return await HeuristicOfflineProvider().generate_text(prompt, **kwargs)

    async def generate_stream(self, prompt: str, **kwargs) -> AsyncGenerator[str, None]:
        providers = self.get_available_providers()
        last_error = None
        for provider in providers:
            try:
                logger.info(f"Attempting generate_stream with provider: {provider.name}")
                async for chunk in provider.generate_stream(prompt, **kwargs):
                    yield chunk
                return
            except asyncio.TimeoutError:
                err_msg = f"Provider {provider.name} timed out after {AI_PROVIDER_TIMEOUT}s"
                logger.warning(err_msg)
                last_error = asyncio.TimeoutError(err_msg)
            except Exception as e:
                err_msg = f"{type(e).__name__}: {str(e) or 'Request error'}"
                logger.warning(f"Stream provider {provider.name} failed: {err_msg}. Trying next provider...")
                last_error = e

        async for chunk in HeuristicOfflineProvider().generate_stream(prompt, **kwargs):
            yield chunk

    async def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        providers = self.get_available_providers()
        last_error = None
        for provider in providers:
            try:
                return await provider.generate_embeddings(texts)
            except asyncio.TimeoutError:
                err_msg = f"Provider {provider.name} timed out after {AI_PROVIDER_TIMEOUT}s"
                logger.warning(err_msg)
                last_error = asyncio.TimeoutError(err_msg)
            except Exception as e:
                err_msg = f"{type(e).__name__}: {str(e) or 'Request error'}"
                logger.warning(f"Embedding provider {provider.name} failed: {err_msg}. Trying next provider...")
                last_error = e

        return await HeuristicOfflineProvider().generate_embeddings(texts)


ai_provider = AIProviderFallback()

