import apiClient from "@/lib/api-client";
import type {
  LoginRequest,
  RegisterRequest,
  ChangePasswordRequest,
  UpdateProfileRequest,
} from "@/types/api";
import type { AuthResponse, User } from "@/types";

const AUTH_PREFIX = "/api/v1/auth";
const USERS_PREFIX = "/api/v1/users";

export const authService = {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post(`${AUTH_PREFIX}/register`, {
      email: data.email,
      username: data.username,
      password: data.password,
      full_name: data.fullName,
      role: data.role,
    });
    return response.data;
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post(`${AUTH_PREFIX}/login`, {
      email: data.email,
      password: data.password,
    });
    return response.data;
  },

  async refreshToken(refreshToken: string) {
    const response = await apiClient.post(`${AUTH_PREFIX}/refresh`, {
      refresh_token: refreshToken,
    });
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post(`${AUTH_PREFIX}/logout`);
  },

  async changePassword(data: ChangePasswordRequest): Promise<void> {
    await apiClient.post(`${AUTH_PREFIX}/change-password`, {
      current_password: data.currentPassword,
      new_password: data.newPassword,
    });
  },

  async getProfile(): Promise<User> {
    const response = await apiClient.get(`${USERS_PREFIX}/me`);
    return response.data;
  },

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const response = await apiClient.put(`${USERS_PREFIX}/me`, {
      full_name: data.fullName,
      avatar_url: data.avatarUrl,
      preferences: data.preferences,
    });
    return response.data;
  },

  async verifyEmail(token: string): Promise<void> {
    await apiClient.post(`${AUTH_PREFIX}/verify-email`, { token });
  },

  async resendVerification(): Promise<void> {
    await apiClient.post(`${AUTH_PREFIX}/resend-verification`);
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post(`${AUTH_PREFIX}/forgot-password`, { email });
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post(`${AUTH_PREFIX}/reset-password`, { token, new_password: newPassword });
  },

  async deleteAccount(): Promise<void> {
    await apiClient.delete(`${USERS_PREFIX}/me`);
  },
};
