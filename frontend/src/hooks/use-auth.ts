"use client"

import { useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/store/auth-store"
import { authService } from "@/services/auth-service"
import { setTokens, clearTokens, setLogoutHandler, loadTokens } from "@/lib/api-client"
import type { LoginRequest, RegisterRequest } from "@/types/api"
import { toast } from "@/hooks/use-toast"

export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, setLoading, logout: storeLogout } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    setLogoutHandler(() => {
      storeLogout()
      router.push("/login")
    })

    loadTokens()
    const access = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
    if (!access) {
      setLoading(false)
    } else if (!user) {
      authService.getProfile().then(setUser).catch(() => {
        clearTokens()
        setLoading(false)
      })
    } else {
      setLoading(false)
    }
  }, [storeLogout, router, setUser, setLoading, user])

  const login = useCallback(async (data: LoginRequest) => {
    setLoading(true)
    try {
      const response = await authService.login(data)
      const access = response.tokens?.accessToken || (response.tokens as any)?.access_token
      const refresh = response.tokens?.refreshToken || (response.tokens as any)?.refresh_token
      if (access && refresh) {
        setTokens(access, refresh)
      }
      setUser(response.user)
      toast({ title: "Welcome back!", variant: "success" })
      router.push("/dashboard")
      return response
    } catch (error: any) {
      console.error("Backend Login Exception:", error?.response?.data || error)
      let message = "Login failed"
      if (error?.response?.data?.detail) {
        message = typeof error.response.data.detail === "string"
          ? error.response.data.detail
          : JSON.stringify(error.response.data.detail)
      } else if (error?.response?.data?.error) {
        message = typeof error.response.data.error === "string"
          ? error.response.data.error
          : JSON.stringify(error.response.data.error)
      } else if (error?.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        message = error.response.data.errors.map((e: any) => `${e.field || "Error"}: ${e.message}`).join("; ")
      } else if (error instanceof Error) {
        message = error.message
      } else if (error?.message) {
        message = String(error.message)
      }
      toast({ title: "Login failed", description: message, variant: "destructive" })
      throw error
    } finally {
      setLoading(false)
    }
  }, [setLoading, setUser, router])

  const register = useCallback(async (data: RegisterRequest) => {
    setLoading(true)
    try {
      const response = await authService.register(data)
      const access = response.tokens?.accessToken || (response.tokens as any)?.access_token
      const refresh = response.tokens?.refreshToken || (response.tokens as any)?.refresh_token
      if (access && refresh) {
        setTokens(access, refresh)
      }
      setUser(response.user)
      toast({ title: "Account created! Welcome to SmartStudy AI.", variant: "success" })
      router.push("/dashboard")
      return response
    } catch (error: any) {
      console.error("Backend Registration Exception:", error?.response?.data || error)
      let message = "Registration failed"
      if (error?.response?.data?.detail) {
        message = typeof error.response.data.detail === "string"
          ? error.response.data.detail
          : JSON.stringify(error.response.data.detail)
      } else if (error?.response?.data?.error) {
        message = typeof error.response.data.error === "string"
          ? error.response.data.error
          : JSON.stringify(error.response.data.error)
      } else if (error?.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        message = error.response.data.errors.map((e: any) => `${e.field || "Error"}: ${e.message}`).join("; ")
      } else if (error instanceof Error) {
        message = error.message
      } else if (error?.message) {
        message = String(error.message)
      }
      toast({ title: "Registration failed", description: message, variant: "destructive" })
      throw error
    } finally {
      setLoading(false)
    }
  }, [setLoading, setUser, router])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // ignore
    }
    clearTokens()
    storeLogout()
    router.push("/")
  }, [storeLogout, router])

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await authService.getProfile()
      setUser(profile)
    } catch {
      // ignore
    }
  }, [setUser])

  return { user, isAuthenticated, isLoading, login, register, logout, refreshProfile }
}
