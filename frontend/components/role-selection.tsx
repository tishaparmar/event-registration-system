"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Users, UserCheck } from "lucide-react"

interface RoleSelectionProps {
  onSelectRole: (role: string) => void
}

export default function RoleSelection({ onSelectRole }: RoleSelectionProps) {
  const roles = [
    {
      id: "admin",
      title: "Admin",
      description: "Manage users and approve events",
      icon: Shield,
      color: "bg-blue-500/10 border-blue-500/20",
      iconColor: "text-blue-500",
    },
    {
      id: "organizer",
      title: "Organizer",
      description: "Create and manage events",
      icon: Users,
      color: "bg-green-500/10 border-green-500/20",
      iconColor: "text-green-500",
    },
    {
      id: "participant",
      title: "Participant",
      description: "Browse and register for events",
      icon: UserCheck,
      color: "bg-amber-500/10 border-amber-500/20",
      iconColor: "text-amber-500",
    },
  ]

  return (
    <div className="flex items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-2 text-balance">Event Registration System</h1>
          <p className="text-muted text-lg">Select your role to get started</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const IconComponent = role.icon
            return (
              <Card
                key={role.id}
                className={`p-8 cursor-pointer transition-all hover:shadow-lg hover:border-opacity-100 border-2 ${role.color}`}
                onClick={() => onSelectRole(role.id)}
              >
                <div className="flex flex-col items-center text-center">
                  <IconComponent className={`w-12 h-12 mb-4 ${role.iconColor}`} />
                  <h2 className="text-2xl font-bold mb-2">{role.title}</h2>
                  <p className="text-muted text-sm mb-6">{role.description}</p>
                  <Button className="w-full bg-primary hover:bg-primary-dark">Select {role.title}</Button>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
