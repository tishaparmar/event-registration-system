"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import PublicNavbar from "@/components/public-navbar"
import LandingHero from "@/components/landing-hero"
import { Button } from "@/components/ui/button"
import { getToken, getRole } from "@/lib/auth"

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in
    const token = getToken()
    const role = getRole()

    console.log("Home page - Token:", token ? "exists" : "none", "Role:", role)

    // If logged in, redirect to their dashboard
    if (token && role) {
      console.log(`Redirecting to /dashboard/${role}`)
      router.push(`/dashboard/${role}`)
    }
  }, [router])

  return (
    <main className="min-h-screen bg-background">
      <PublicNavbar />
      <LandingHero />

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Why Choose EventHub?</h2>
            <p className="text-lg text-muted-foreground">Everything you need to manage successful events</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "For Organizers",
                description: "Create events, manage registrations, and track attendance with an intuitive dashboard.",
              },
              {
                title: "For Participants",
                description: "Discover events, register with one click, and download certificates after attendance.",
              },
              {
                title: "Secure & Reliable",
                description: "Enterprise-grade security with JWT authentication and role-based access control.",
              },
            ].map((feature, i) => (
              <div key={i} className="p-6 border border-border rounded-lg hover:shadow-lg transition">
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Ready to Get Started?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of event organizers and participants using EventHub
          </p>
          <Button size="lg" onClick={() => router.push("/role-selection")} className="gap-2">
            Create Your Account Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold mb-4">EventHub</h3>
              <p className="text-sm text-gray-300">Professional event management platform</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white transition">Features</a></li>
                <li><a href="#" className="hover:text-white transition">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-sm text-gray-300">
            <p>&copy; 2025 EventHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}
