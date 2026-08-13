import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SmartStudy AI: AI-Powered Intelligent Learning Assistant using RAG and Multi-LLM Integration",
  description: "SmartStudy AI is an AI-powered learning platform that helps students transform study materials into summaries, quizzes, flashcards, mind maps, AI-powered explanations, and personalized learning resources using Retrieval-Augmented Generation (RAG) and Multi-LLM integration.",
  keywords: ["SmartStudy AI", "RAG", "Multi-LLM", "OCR", "Vector Database", "pgvector", "FastAPI", "Next.js", "AI Tutor", "Mind Map Generator", "Quiz Generator", "Flashcards"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${plusJakarta.variable} dark`} suppressHydrationWarning>
      <body className="font-sans bg-[#050608] text-[#F7F8FA] antialiased selection:bg-[#00FF95]/30 selection:text-[#00FF95] min-h-screen overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
