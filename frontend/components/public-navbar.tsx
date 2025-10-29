"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { isAuthenticated, getRole, logout } from "@/lib/auth"

export default function PublicNavbar() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    setIsLoggedIn(isAuthenticated())
    setUserRole(getRole())
  }, [])

  const handleLogout = () => {
    logout()
    setIsLoggedIn(false)
    setUserRole(null)
  }

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-primary cursor-pointer" onClick={() => router.push("/")}>
              EventHub
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {isLoggedIn && userRole ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => router.push(`/dashboard/${userRole}`)}
                >
                  Go to Dashboard
                </Button>
                <Button variant="outline" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => router.push("/login")}>
                  Sign In
                </Button>
                <Button onClick={() => router.push("/role-selection")}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
