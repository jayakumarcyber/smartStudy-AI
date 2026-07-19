"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Brain, Sparkles, BarChart3, ArrowRight, GraduationCap } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Learning",
    description: "Smart summaries, quizzes, and flashcards generated from your notes using advanced AI.",
  },
  {
    icon: BookOpen,
    title: "Multi-Format Notes",
    description: "Upload PDFs, images, or text. OCR extracts text from images automatically.",
  },
  {
    icon: Sparkles,
    title: "Content Generation",
    description: "Generate PPTs, PDFs, mind maps, and even video summaries from your study material.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Track your study progress, streaks, and performance with detailed analytics.",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <GraduationCap className="h-6 w-6 text-primary" />
            SmartStudy AI
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <a href="/login">Login</a>
            </Button>
            <Button asChild>
              <a href="/register">Get Started</a>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="container py-24 text-center">
          <motion.div initial="initial" animate="animate" variants={fadeUp} transition={{ duration: 0.5 }}>
            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl mb-6">
              Learn Smarter with{" "}
              <span className="text-primary">AI</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Transform your study materials into interactive quizzes, flashcards, summaries, and more.
              Powered by cutting-edge AI.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <a href="/register">
                  Start Learning Free <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#features">Learn More</a>
              </Button>
            </div>
          </motion.div>
        </section>

        <section id="features" className="container py-24">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">Everything You Need to Study Effectively</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From note-taking to content generation, SmartStudy AI provides all the tools you need.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <feature.icon className="h-10 w-10 text-primary mb-2" />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm">{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} SmartStudy AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
