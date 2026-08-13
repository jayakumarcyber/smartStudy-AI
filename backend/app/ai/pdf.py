from __future__ import annotations

import html
import io
import logging
import re
from typing import Optional

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from app.ai.provider import ai_provider

logger = logging.getLogger(__name__)


class NumberedCanvas(canvas.Canvas):
    """Custom canvas that adds page numbers and footer decorations to every page."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count: int):
        self.saveState()
        self.setFont("Helvetica", 9)
        self.setFillColor(colors.HexColor("#718096"))

        # Footer text & page numbering
        page_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(A4[0] - 0.75 * inch, 0.5 * inch, page_text)
        self.drawString(0.75 * inch, 0.5 * inch, "SmartStudy AI Notes")

        # Footer divider line
        self.setStrokeColor(colors.HexColor("#E2E8F0"))
        self.setLineWidth(0.5)
        self.line(0.75 * inch, 0.65 * inch, A4[0] - 0.75 * inch, 0.65 * inch)

        self.restoreState()


class PDFGenerator:
    async def generate_study_content(self, raw_text: str, title: str = "Study Notes") -> str:
        """Invokes AI to generate detailed, structured Markdown study content from raw text."""
        if not raw_text or not raw_text.strip():
            logger.warning("[PDFGenerator] Raw text empty, returning minimal header")
            return f"# {title}\n\nNo content available."

        prompt = f"""You are an expert academic tutor.
Transform the following study material into a detailed, comprehensive, beautifully structured study guide in Markdown.

Title: {title}

STUDY MATERIAL:
{raw_text[:12000]}

Format Guidelines:
- Use `# Title` for the main title
- Use `## Heading` for main topic sections
- Use `### Subheading` for specific subtopics
- Use bullet points (`- ` or `* `) for key takeaways and facts
- Use numbered lists (`1. `) for sequential processes
- Use **bold text** for important terms and definitions
- Provide full explanations and clear details. DO NOT abbreviate or truncate.

STUDY GUIDE:"""

        try:
            logger.info(f"[PDFGenerator] Invoking AI to generate content for '{title}' (Input text length: {len(raw_text)})")
            ai_text = await ai_provider.generate_text(prompt, max_tokens=2048)
            ai_response_len = len(ai_text) if ai_text else 0
            logger.info(f"AI response length: {ai_response_len} characters")

            if ai_text and ai_text.strip():
                return ai_text.strip()
            logger.warning("[PDFGenerator] AI response was empty, using structured fallback")
        except Exception as e:
            logger.warning(f"[PDFGenerator] AI generation error: {e}, using structured fallback")

        # Fallback if AI call fails or is empty
        fallback = f"# {title}\n\n## Study Material Summary\n\n" + raw_text.strip()
        return fallback

    def _format_markdown_inline(self, text: str) -> str:
        """Safely escapes XML special characters while converting Markdown inline formatting."""
        # 1. Escape XML characters so ReportLab XML parser doesn't choke on <, >, &
        s = html.escape(text)

        # 2. Bold: **text** or __text__ -> <b>text</b>
        s = re.sub(r"\*\*(.*?)\*\*", r"<b>\1</b>", s)
        s = re.sub(r"__(.*?)__", r"<b>\1</b>", s)

        # 3. Italic: *text* or _text_ -> <i>text</i>
        s = re.sub(r"\*(.*?)\*", r"<i>\1</i>", s)
        s = re.sub(r"_(.*?)_", r"<i>\1</i>", s)

        # 4. Monospace code: `text` -> <font face="Courier">\1</font>
        s = re.sub(r"`(.*?)`", r'<font face="Courier">\1</font>', s)

        return s

    async def generate_pdf(
        self,
        text: str,
        title: str = "Study Notes",
        is_ai_generated: bool = False,
    ) -> bytes:
        """Generates a styled PDF from Markdown text using ReportLab Platypus."""
        content_text = text.strip() if text else ""
        content_length = len(content_text)
        logger.info(f"Content length: {content_length} characters")

        buf = io.BytesIO()
        doc = SimpleDocTemplate(
            buf,
            pagesize=A4,
            rightMargin=0.75 * inch,
            leftMargin=0.75 * inch,
            topMargin=0.75 * inch,
            bottomMargin=0.75 * inch,
        )

        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            "CustomTitle",
            parent=styles["Title"],
            fontSize=22,
            leading=26,
            textColor=colors.HexColor("#1A202C"),
            spaceAfter=14,
            alignment=0,
        )
        h1_style = ParagraphStyle(
            "CustomH1",
            parent=styles["Heading1"],
            fontSize=15,
            leading=19,
            textColor=colors.HexColor("#2B6CB0"),
            spaceBefore=14,
            spaceAfter=6,
            keepWithNext=True,
        )
        h2_style = ParagraphStyle(
            "CustomH2",
            parent=styles["Heading2"],
            fontSize=12,
            leading=16,
            textColor=colors.HexColor("#2D3748"),
            spaceBefore=10,
            spaceAfter=4,
            keepWithNext=True,
        )
        body_style = ParagraphStyle(
            "CustomBody",
            parent=styles["Normal"],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#2D3748"),
            spaceAfter=6,
        )
        bullet_style = ParagraphStyle(
            "CustomBullet",
            parent=styles["Normal"],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#2D3748"),
            spaceAfter=4,
            leftIndent=15,
        )

        story = []
        num_paragraphs = 0

        # Always include Document Title Header at top if text doesn't start with h1
        lines = content_text.split("\n")
        has_title_heading = lines and lines[0].strip().startswith("# ")

        if not has_title_heading and title:
            formatted_title = self._format_markdown_inline(title)
            story.append(Paragraph(formatted_title, title_style))
            story.append(Spacer(1, 8))
            num_paragraphs += 1

        in_code_block = False
        code_lines = []

        for line in lines:
            stripped = line.strip()

            if stripped.startswith("```"):
                if in_code_block:
                    code_content = html.escape("\n".join(code_lines))
                    code_style = ParagraphStyle(
                        "CodeBlock",
                        parent=body_style,
                        fontName="Courier",
                        fontSize=9,
                        leading=12,
                        textColor=colors.HexColor("#1A202C"),
                        leftIndent=10,
                    )
                    story.append(Paragraph(code_content.replace("\n", "<br/>"), code_style))
                    story.append(Spacer(1, 4))
                    num_paragraphs += 1
                    code_lines = []
                    in_code_block = False
                else:
                    in_code_block = True
                continue

            if in_code_block:
                code_lines.append(line)
                continue

            if not stripped:
                story.append(Spacer(1, 4))
                continue

            if stripped.startswith("# "):
                formatted = self._format_markdown_inline(stripped[2:])
                story.append(Paragraph(formatted, title_style))
                story.append(Spacer(1, 6))
                num_paragraphs += 1
            elif stripped.startswith("## "):
                formatted = self._format_markdown_inline(stripped[3:])
                story.append(Paragraph(formatted, h1_style))
                num_paragraphs += 1
            elif stripped.startswith("### ") or stripped.startswith("#### "):
                heading_text = stripped.lstrip("#").strip()
                formatted = self._format_markdown_inline(heading_text)
                story.append(Paragraph(formatted, h2_style))
                num_paragraphs += 1
            elif stripped.startswith("- ") or stripped.startswith("* ") or stripped.startswith("+ "):
                item_text = stripped[2:].strip()
                formatted = self._format_markdown_inline(item_text)
                story.append(Paragraph(f"• {formatted}", bullet_style))
                num_paragraphs += 1
            elif re.match(r"^\d+\.\s", stripped):
                match = re.match(r"^(\d+\.)\s*(.*)", stripped)
                if match:
                    prefix, item_text = match.group(1), match.group(2)
                    formatted = self._format_markdown_inline(item_text)
                    story.append(Paragraph(f"<b>{prefix}</b> {formatted}", bullet_style))
                    num_paragraphs += 1
                else:
                    formatted = self._format_markdown_inline(stripped)
                    story.append(Paragraph(formatted, body_style))
                    num_paragraphs += 1
            else:
                formatted = self._format_markdown_inline(stripped)
                story.append(Paragraph(formatted, body_style))
                num_paragraphs += 1

        # Story Guard: Ensure Story is never empty
        if num_paragraphs == 0:
            logger.warning("[PDFGenerator] Story list empty, adding fallback title & paragraph")
            fallback_title = self._format_markdown_inline(title or "Study Notes")
            fallback_text = self._format_markdown_inline(content_text or "No content available.")
            story.append(Paragraph(fallback_title, title_style))
            story.append(Spacer(1, 8))
            story.append(Paragraph(fallback_text, body_style))
            num_paragraphs += 2

        logger.info(f"Number of paragraphs: {num_paragraphs}")

        doc.build(story, canvasmaker=NumberedCanvas)
        pdf_bytes = buf.getvalue()
        generated_size = len(pdf_bytes)
        logger.info(f"Generated file size: {generated_size} bytes")

        return pdf_bytes
