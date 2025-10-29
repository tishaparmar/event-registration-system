"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import SignupForm from "@/components/signup-form"
import Toast from "@/components/toast-notification"
import { ArrowLeft } from "lucide-react"
import { setToken, setRole, setUserName } from "@/lib/auth"

export default function SignupPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const role = searchParams.get("role") || "participant"
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)

  const handleSignup = async (formData: any) => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...formData, role }),
    })

    const data = await response.json()

    console.log("Signup Backend Response:", data) // Debug log

    if (!response.ok) {
      setToast({ message: data.message || "Signup failed", type: "error" })
      return
    }

    // ✅ Backend returns 'access_token', not 'token'
    const token = data.access_token || data.token
    
    if (!token) {
      console.error("❌ No token in response!")
      setToast({ message: "Signup failed - no token received", type: "error" })
      return
    }

    // Save token
    setToken(token)
    console.log("✅ Token saved:", token)

    // Save role - backend returns 'Participant' or 'Organizer', convert to lowercase
    const backendRole = data.role?.toLowerCase() || role
    setRole(backendRole)
    console.log("✅ Role saved:", backendRole)

    // Save user name
    if (formData.name) {
      setUserName(formData.name)
    } else if (data.user && data.user.name) {
      setUserName(data.user.name)
    } else if (data.name) {
      setUserName(data.name)
    } else if (formData.email) {
      setUserName(formData.email.split('@')[0])
    }

    setToast({ message: "Account created successfully!", type: "success" })

    // Verify what was saved
    console.log("Saved to localStorage:")
    console.log("  token:", localStorage.getItem("token"))
    console.log("  userRole:", localStorage.getItem("userRole"))
    console.log("  userName:", localStorage.getItem("userName"))

    setTimeout(() => {
      router.push(`/dashboard/${backendRole}`)
    }, 1000)
  } catch (error) {
    console.error("Signup error:", error)
    setToast({ message: "An error occurred. Please try again.", type: "error" })
  }
}


  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <button
          onClick={() => router.push("/role-selection")}
          className="flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to role selection
        </button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Create Account</h1>
          <p className="text-muted-foreground capitalize">Sign up as {role}</p>
        </div>

        <SignupForm onSubmit={handleSignup} role={role} />

        <div className="text-center mt-6">
          <p className="text-muted-foreground">
            Already have an account?{" "}
            <button onClick={() => router.push("/login")} className="text-primary font-semibold hover:underline">
              Sign in
            </button>
          </p>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  )
}
