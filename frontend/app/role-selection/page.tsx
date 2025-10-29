"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Users, Briefcase, ArrowRight } from "lucide-react"

export default function RoleSelectionPage() {
  const router = useRouter()

  const handleRoleSelect = (role: string) => {
    localStorage.setItem("selectedRole", role)
    router.push(`/signup?role=${role}`)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Join EventHub</h1>
          <p className="text-lg text-muted-foreground">Choose your role to get started</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Participant Card */}
          <Card
            className="p-8 border-2 border-border hover:border-primary hover:shadow-lg transition cursor-pointer"
            onClick={() => handleRoleSelect("participant")}
          >
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Participant</h2>
                <p className="text-muted-foreground">
                  Browse and register for events. Download certificates after attendance.
                </p>
              </div>
              <ul className="text-sm text-muted-foreground space-y-2 w-full text-left">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                  Discover upcoming events
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                  One-click registration
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                  Download certificates
                </li>
              </ul>
              <Button className="w-full gap-2 mt-4">
                Continue as Participant <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Card>

          {/* Organizer Card */}
          <Card
            className="p-8 border-2 border-border hover:border-primary hover:shadow-lg transition cursor-pointer"
            onClick={() => handleRoleSelect("organizer")}
          >
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Briefcase className="w-8 h-8 text-secondary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Organizer</h2>
                <p className="text-muted-foreground">
                  Create and manage events. Track registrations and issue certificates.
                </p>
              </div>
              <ul className="text-sm text-muted-foreground space-y-2 w-full text-left">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-secondary rounded-full" />
                  Create events easily
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-secondary rounded-full" />
                  Manage registrations
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-secondary rounded-full" />
                  Issue certificates
                </li>
              </ul>
              <Button className="w-full gap-2 mt-4 bg-secondary hover:bg-secondary/90">
                Continue as Organizer <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            Already have an account?{" "}
            <button onClick={() => router.push("/login")} className="text-primary font-semibold hover:underline">
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </main>
  )
}
