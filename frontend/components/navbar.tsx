"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { logout } from "@/lib/auth"

interface NavbarProps {
  role: "participant" | "organizer" | "admin"
}

export default function Navbar({ role }: NavbarProps) {
  const router = useRouter()

  const handleLogout = () => {
    logout()
  }

  return (
    <nav className="bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-primary">EventHub</h1>
            <span className="ml-4 text-sm text-muted-foreground capitalize">
              {role} Dashboard
            </span>
          </div>
          
          <Button 
            variant="outline" 
            onClick={handleLogout}
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>
    </nav>
  )
}
