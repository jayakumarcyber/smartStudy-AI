"use client";

import Link from "next/link";
import { Sparkles, Github, Twitter, Linkedin } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="relative bg-[#050608] text-[#9CA3AF] overflow-hidden pt-20 pb-12 border-t border-white/[0.08]">
      
      {/* Animated Gradient Line Divider at Top */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00FF95]/50 to-transparent" />

      {/* Subtle Background Glow Blob */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#00FF95]/[0.03] rounded-full blur-[140px] pointer-events-none" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Main Footer Links & Brand Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-[#00FF95] flex items-center justify-center text-black font-bold shadow-[0_0_20px_rgba(0,255,149,0.4)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="font-space font-extrabold text-xl text-[#F7F8FA]">
                SmartStudy <span className="text-[#00FF95]">AI</span>
              </span>
            </Link>

            <p className="text-xs text-[#9CA3AF] font-light max-w-sm leading-relaxed font-jakarta">
              SmartStudy AI is an AI-powered intelligent learning assistant that combines Retrieval-Augmented Generation (RAG), OCR, Vector Search, and Multi-LLM Integration to deliver personalized, interactive, and efficient learning experiences.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[#9CA3AF] hover:text-white hover:border-[#00FF95] transition-all"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[#9CA3AF] hover:text-white hover:border-[#00FF95] transition-all"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[#9CA3AF] hover:text-white hover:border-[#00FF95] transition-all"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="font-space text-xs font-bold uppercase tracking-wider text-[#F7F8FA]">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs font-light">
              <li>
                <a href="#features" className="hover:text-[#00FF95] transition-colors">
                  AI Features
                </a>
              </li>
              <li>
                <a href="#dashboard-preview" className="hover:text-[#00FF95] transition-colors">
                  Interactive Demo
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#00FF95] transition-colors">
                  Pipeline Workflow
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-[#00FF95] transition-colors">
                  AI Architecture
                </a>
              </li>
            </ul>
          </div>

          {/* Project Links */}
          <div className="space-y-3">
            <h4 className="font-space text-xs font-bold uppercase tracking-wider text-[#F7F8FA]">
              Project Overview
            </h4>
            <ul className="space-y-2 text-xs font-light">
              <li>
                <a href="#highlights" className="hover:text-[#00FF95] transition-colors">
                  Project Highlights
                </a>
              </li>
              <li>
                <a href="#tech-stack" className="hover:text-[#00FF95] transition-colors">
                  Technology Stack
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#00FF95] transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-3">
            <h4 className="font-space text-xs font-bold uppercase tracking-wider text-[#F7F8FA]">
              Account
            </h4>
            <ul className="space-y-2 text-xs font-light">
              <li>
                <Link href="/login" className="hover:text-[#00FF95] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#00FF95] transition-colors">
                  Get Started
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar Copyright */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#9CA3AF]">
          <p>© 2026 SmartStudy AI. Intelligent Learning Assistant using RAG & Multi-LLM Integration.</p>
          <div className="flex items-center gap-2 text-[11px] text-[#00FF95]">
            <span className="w-2 h-2 rounded-full bg-[#00FF95] animate-pulse" />
            <span>Systems Active • RAG & Multi-LLM Operational</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
