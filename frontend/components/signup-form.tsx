"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"

interface SignupFormProps {
  onSubmit: (formData: { email: string; password: string; name: string; organizationName?: string }) => Promise<void>
  role?: string
}

export default function SignupForm({ onSubmit, role = "participant" }: SignupFormProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [organizationName, setOrganizationName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    setIsLoading(true)
    try {
      await onSubmit({
        email,
        password,
        name,
        ...(role === "organizer" && { organizationName }),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="p-6 border border-border bg-white">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-foreground font-medium">
            Full Name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isLoading}
            className="bg-white border-border text-foreground placeholder-muted-foreground"
          />
        </div>

        {role === "organizer" && (
          <div className="space-y-2">
            <Label htmlFor="organizationName" className="text-foreground font-medium">
              Organization Name
            </Label>
            <Input
              id="organizationName"
              type="text"
              placeholder="Your Organization"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              required
              disabled={isLoading}
              className="bg-white border-border text-foreground placeholder-muted-foreground"
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email" className="text-foreground font-medium">
            Email Address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
            className="bg-white border-border text-foreground placeholder-muted-foreground"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-foreground font-medium">
            Password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
            className="bg-white border-border text-foreground placeholder-muted-foreground"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-foreground font-medium">
            Confirm Password
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={isLoading}
            className="bg-white border-border text-foreground placeholder-muted-foreground"
          />
        </div>

        {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</p>}

        <Button type="submit" className="w-full" disabled={isLoading} size="lg">
          {isLoading ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </Card>
  )
}
