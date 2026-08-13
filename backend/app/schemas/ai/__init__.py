from app.schemas.ai.chat import (
    ChatRequest,
    ChatResponse,
    ChatSessionCreate,
    ChatSessionResponse,
)
from app.schemas.ai.document import (
    DocumentUploadResponse,
    DocumentResponse,
    DocumentListResponse,
)
from app.schemas.ai.generation import (
    SummaryRequest,
    QuizRequest,
    FlashcardRequest,
    MindMapRequest,
    PPTRequest,
    PDFRequest,
    TranslationRequest,
    VideoRequest,
    GenerationResponse,
)

__all__ = [
    "ChatRequest",
    "ChatResponse",
    "ChatSessionCreate",
    "ChatSessionResponse",
    "DocumentUploadResponse",
    "DocumentResponse",
    "DocumentListResponse",
    "SummaryRequest",
    "QuizRequest",
    "FlashcardRequest",
    "MindMapRequest",
    "PPTRequest",
    "PDFRequest",
    "TranslationRequest",
    "VideoRequest",
    "GenerationResponse",
]
