"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import LoginForm from "@/components/login-form"
import { setToken, setRole, setUserName } from "@/lib/auth"
import Toast from "@/components/toast-notification"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const role = searchParams.get("role")
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)
  const [selectedRole, setSelectedRole] = useState<string | null>(role)

  const handleLogin = async (email: string, password: string) => {
    if (!selectedRole) {
      setToast({ message: "Please select a role", type: "error" })
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()
      console.log("Backend Response:", data)

      if (!response.ok) {
        setToast({ message: data.msg || "Login failed", type: "error" })
        return
      }

      // Ensure admin role is only allowed for predefined admin
      const backendRole = data.role?.toLowerCase()
      if (selectedRole === "admin" && backendRole !== "admin") {
        setToast({ message: "You are not authorized as admin", type: "error" })
        return
      }

      const token = data.access_token
      if (!token) {
        setToast({ message: "Login failed - no token received", type: "error" })
        return
      }

      // Save token & role
      setToken(token)
      setRole(selectedRole)
      setUserName(data.user?.name || email.split("@")[0])
      setToast({ message: "Login successful!", type: "success" })

      setTimeout(() => {
        router.push(`/dashboard/${selectedRole}`)
      }, 1000)
    } catch (error) {
      console.error("Login error:", error)
      setToast({ message: "An error occurred. Please try again.", type: "error" })
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to your account</p>
        </div>

        {!selectedRole && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Button
              variant={selectedRole === "participant" ? "default" : "outline"}
              onClick={() => setSelectedRole("participant")}
              className="w-full"
            >
              Participant
            </Button>
            <Button
              variant={selectedRole === "organizer" ? "default" : "outline"}
              onClick={() => setSelectedRole("organizer")}
              className="w-full"
            >
              Organizer
            </Button>
            <Button
              variant={selectedRole === "admin" ? "default" : "outline"}
              onClick={() => setSelectedRole("admin")}
              className="w-full bg-red-500 text-white hover:bg-red-600"
            >
              Admin
            </Button>
          </div>
        )}

        {selectedRole && (
          <>
            <div className="mb-4 p-3 bg-primary/5 border border-primary/20 rounded-lg text-center">
              <p className="text-sm text-foreground">
                Signing in as <span className="font-semibold capitalize">{selectedRole}</span>
              </p>
              <button onClick={() => setSelectedRole(null)} className="text-xs text-primary hover:underline mt-1">
                Change role
              </button>
            </div>
            <LoginForm onSubmit={handleLogin} />
          </>
        )}

        <div className="text-center mt-6">
          <p className="text-muted-foreground">
            Don't have an account?{" "}
            <button
              onClick={() => router.push("/role-selection")}
              className="text-primary font-semibold hover:underline"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  )
}
