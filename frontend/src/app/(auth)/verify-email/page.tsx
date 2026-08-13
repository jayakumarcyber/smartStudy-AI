"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { MotionDiv } from "@/components/motion-div"
import { GraduationCap, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { authService } from "@/services/auth-service"

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!token) {
      setStatus("error")
      setMessage("No verification token provided.")
      return
    }
    authService.verifyEmail(token)
      .then(() => {
        setStatus("success")
        setMessage("Your email has been verified successfully!")
      })
      .catch(() => {
        setStatus("error")
        setMessage("Invalid or expired verification token.")
      })
  }, [token])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <MotionDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2 font-bold text-2xl">
            <GraduationCap className="h-8 w-8 text-primary" />
            SmartStudy AI
          </Link>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Email Verification</CardTitle>
            <CardDescription>
              {status === "loading" ? "Verifying your email..." : status === "success" ? "Verified!" : "Verification failed"}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            {status === "loading" ? (
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
            ) : status === "success" ? (
              <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
            ) : (
              <XCircle className="h-12 w-12 text-destructive mx-auto" />
            )}
            <p className="text-sm text-muted-foreground">{message}</p>
            {status === "success" ? (
              <Button asChild className="w-full">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : status === "error" ? (
              <Button variant="outline" asChild className="w-full">
                <Link href="/login">Back to Sign In</Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </MotionDiv>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <VerifyEmailContent />
    </Suspense>
  )
}
