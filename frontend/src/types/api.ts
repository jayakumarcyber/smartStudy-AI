export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  withCredentials: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  fullName: string;
  role: "student" | "teacher";
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  fullName?: string;
  avatarUrl?: string;
  preferences?: Record<string, unknown>;
}

export interface CreateNoteRequest {
  title: string;
  content?: string;
  subject?: string;
  tags?: string[];
}

export interface GenerateQuizRequest {
  noteId: string;
  title?: string;
  questionCount?: number;
  difficulty?: "easy" | "medium" | "hard";
}

export interface GenerateFlashcardsRequest {
  noteId: string;
  count?: number;
}

export interface GenerateSummaryRequest {
  noteId: string;
  maxLength?: number;
}

export interface TranslateRequest {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface GenerateMindMapRequest {
  noteId: string;
}

export interface GeneratePPTRequest {
  noteId: string;
  template?: string;
}

export interface GeneratePDFRequest {
  noteId: string;
  format?: "study" | "detailed";
}

export interface GenerateVideoRequest {
  noteId: string;
  duration?: number;
  voice?: string;
}

export interface CreateStudyPlanRequest {
  title: string;
  description?: string;
  tasks: {
    title: string;
    description?: string;
    dueDate?: string;
    subject?: string;
  }[];
}
