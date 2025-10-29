"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getRole, getToken, removeToken, setRole } from "@/lib/auth"
import apiClient from "@/lib/api-client"
import { Loader2 } from "lucide-react"

export default function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode, requiredRole?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    const check = async () => {
      const token = getToken()
      const role = getRole()

      if (!token) {
        router.push("/login")
        return
      }

      try {
        const res = await apiClient.get("/auth/me")

        if (!res.success || !res.data) {
          removeToken()
          router.push("/login")
          return
        }

        const backendRole = res.data.role?.toLowerCase()

        if (requiredRole && backendRole !== requiredRole) {
          router.push("/login")
          return
        }

        // Update role if it's different from what we have
        if (backendRole !== role) {
          setRole(res.data.role)
        }

        setAuthorized(true)
      } catch (e) {
        console.error("Auth check failed:", e)
        removeToken()
        router.push("/login")
      } finally {
        setLoading(false)
      }
    }

    check()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    )
  }

  return authorized ? children : null
}
