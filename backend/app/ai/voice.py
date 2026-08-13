from __future__ import annotations

import io
import logging
import tempfile
from typing import AsyncGenerator, Optional

from app.ai.provider import ai_provider
from app.core.config import settings

logger = logging.getLogger(__name__)


class VoiceChatService:
    async def process_voice_input(self, audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
        transcript = await self.speech_to_text(audio_bytes, mime_type)
        try:
            response = await ai_provider.generate_text(
                f"You are a voice-enabled AI study assistant. The user said: '{transcript}'. "
                f"Respond conversationally and helpfully with relevant educational guidance."
            )
            return response
        except RuntimeError as e:
            logger.warning(f"Voice chat failed (no AI provider): {e}")
            return "AI service is not configured. Please set up an API key (OpenAI, DeepSeek, or Google) to use voice chat."
        except Exception as e:
            logger.error(f"Voice chat failed: {e}")
            return f"I'm sorry, an error occurred while processing your voice input: {str(e)}"

    async def speech_to_text(self, audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
        try:
            import speech_recognition as sr
            r = sr.Recognizer()
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(audio_bytes)
                tmp_path = tmp.name
            with sr.AudioFile(tmp_path) as source:
                audio = r.record(source)
            text = r.recognize_google(audio)
            return text
        except ImportError:
            logger.warning("speech_recognition not installed, returning placeholder")
            return "[Speech recognition unavailable - install speech_recognition package]"
        except Exception as e:
            logger.error(f"STT failed: {e}")
            return "[Could not transcribe audio]"

    async def text_to_speech(self, text: str, voice: str = "default") -> bytes:
        try:
            import pyttsx3
            engine = pyttsx3.init()
            with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
                engine.save_to_file(text, tmp.name)
                engine.runAndWait()
                with open(tmp.name, "rb") as f:
                    return f.read()
        except ImportError:
            logger.warning("pyttsx3 not installed, using gTTS fallback")
            try:
                from gtts import gTTS
                import io
                tts = gTTS(text=text, lang="en", slow=False)
                buf = io.BytesIO()
                tts.write_to_fp(buf)
                buf.seek(0)
                return buf.read()
            except ImportError:
                logger.warning("gTTS also not available, returning empty audio")
                return b""


voice_service = VoiceChatService()
