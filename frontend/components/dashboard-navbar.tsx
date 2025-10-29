"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut, User } from "lucide-react"
import { getRole, getUserName, logout } from "@/lib/auth"

export default function DashboardNavbar() {
  const [userName, setUserNameState] = useState("")
  const [role, setRoleState] = useState("")
  const router = useRouter()

  useEffect(() => {
    setRoleState(getRole() || "")
    setUserNameState(getUserName() || "User")
  }, [])

  const handleLogout = () => {
    logout()
  }

  return (
    <nav className="flex justify-between items-center h-16 border-b border-border bg-white px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <User className="w-5 h-5 text-primary" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-foreground capitalize">{role} Dashboard</span>
          <span className="text-muted-foreground text-sm">Welcome, {userName}</span>
        </div>
      </div>
      
      <Button onClick={handleLogout} variant="outline" className="gap-2">
        <LogOut className="w-4 h-4" />
        Logout
      </Button>
    </nav>
  )
}
