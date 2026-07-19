export type UserRole = "student" | "teacher" | "admin";

export interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  detail?: string;
  statusCode: number;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  type: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  fileUrl?: string;
  fileType?: string;
  subject?: string;
  tags: string[];
  summary?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  questions: QuizQuestion[];
  userId: string;
  sourceNoteId?: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface FlashCard {
  id: string;
  front: string;
  back: string;
  deckId: string;
  userId: string;
  createdAt: string;
}

export interface FlashCardDeck {
  id: string;
  title: string;
  description?: string;
  cards: FlashCard[];
  userId: string;
  createdAt: string;
}

export interface StudyPlan {
  id: string;
  title: string;
  description?: string;
  tasks: StudyTask[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
  subject?: string;
}

export interface Analytics {
  totalNotes: number;
  totalQuizzes: number;
  totalFlashcards: number;
  studyTimeMinutes: number;
  streakDays: number;
  recentActivity: Activity[];
}

export interface Activity {
  id: string;
  type: string;
  description: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AISummary {
  summary: string;
  keyPoints: string[];
  readabilityScore?: number;
}

export interface Translation {
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface MindMap {
  id: string;
  title: string;
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  createdAt: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  children?: MindMapNode[];
}

export interface MindMapEdge {
  from: string;
  to: string;
  label?: string;
}
