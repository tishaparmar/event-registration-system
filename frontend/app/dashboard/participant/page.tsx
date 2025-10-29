"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardNavbar from "@/components/dashboard-navbar"
import { getToken, getRole } from "@/lib/auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, Calendar, MapPin, Users, Download, Info } from "lucide-react"
import Toast from "@/components/toast-notification"

interface Event {
  eventId: string
  eventName: string
  date: string
  venue: string
  description: string
  status: "pending" | "approved" | "rejected"
  registrations: number
  organizer: string
}

interface Registration {
  id: string
  eventId: string
  eventName: string
  date: string
  status: "registered" | "attended" | "cancelled"
  certificateUrl?: string
}

export default function ParticipantDashboard() {
  const router = useRouter()
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"browse" | "registered">("browse")
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const token = getToken()
    const role = getRole()

    if (!token) {
      router.push("/login")
      return
    }

    if (role !== "participant") {
      router.push("/")
      return
    }

    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const token = getToken()
      const headers = { Authorization: `Bearer ${token}` }

      const [eventsRes, registrationsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events?status=approved`, {
          headers,
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/my-registrations`, { headers }),
      ])

      if (eventsRes.ok) {
        const eventsData = await eventsRes.json()
        setUpcomingEvents(eventsData.data || [])
      }

      if (registrationsRes.ok) {
        const registrationsData = await registrationsRes.json()
        setRegistrations(registrationsData.data || [])
      }
    } catch (error) {
      setToast({ message: "Failed to load data", type: "error" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (eventId: string) => {
    try {
      const token = getToken()
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/${eventId}/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({}),
        }
      )

      const data = await response.json()
      if (response.ok) {
        setToast({ message: data.msg || "Successfully registered for event!", type: "success" })
        fetchData()
        setShowModal(false)
      } else {
        setToast({ message: data.msg || "Failed to register", type: "error" })
      }
    } catch (error) {
      setToast({ message: "An error occurred", type: "error" })
    }
  }

  const handleCancelRegistration = async (registrationId: string) => {
    if (!confirm("Are you sure you want to cancel this registration?")) return

    try {
      const token = getToken()
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/registrations/${registrationId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (response.ok) {
        setToast({ message: "Registration cancelled", type: "success" })
        fetchData()
      } else {
        setToast({ message: "Failed to cancel registration", type: "error" })
      }
    } catch (error) {
      setToast({ message: "An error occurred", type: "error" })
    }
  }

  // const daysToEvent = (dateStr: string) => {
  //   const eventDate = new Date(dateStr)
  //   const today = new Date()
  //   const diffTime = eventDate.getTime() - today.getTime()
  //   const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  //   return diffDays >= 0 ? `${diffDays} day(s)` : "Event passed"
  // }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNavbar />
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Discover Events</h1>
          <p className="text-muted">Browse and register for events</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-border">
          <button
            onClick={() => setActiveTab("browse")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "browse" ? "text-primary border-b-2 border-primary" : "text-muted hover:text-foreground"
            }`}
          >
            Browse Events
          </button>
          <button
            onClick={() => setActiveTab("registered")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "registered" ? "text-primary border-b-2 border-primary" : "text-muted hover:text-foreground"
            }`}
          >
            My Registrations ({registrations.length})
          </button>
        </div>

        {/* Browse Events */}
        {activeTab === "browse" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => {
              const isRegistered = registrations.some((r) => r.eventId === event.eventId)
              return (
                <Card key={event.eventId} className="p-6 border-border flex flex-col">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold mb-1">{event.eventName}</h3>
                    <p className="text-sm text-muted">{event.organizer}</p>
                  </div>

                  <p className="text-sm text-muted mb-4 flex-1">
                    {event.description.substring(0, 100)}...
                  </p>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-muted">
                      <Calendar className="w-4 h-4" />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-muted">
                      <MapPin className="w-4 h-4" />
                      {event.venue}
                    </div>
                    <div className="flex items-center gap-2 text-muted">
                      <Users className="w-4 h-4" />
                      {event.registrations} registered
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setSelectedEvent(event)
                        setShowModal(true)
                      }}
                    >
                      <Info className="w-4 h-4 mr-2" />
                      View Details
                    </Button>

                    <Button
                      size="sm"
                      className={`flex-1 ${
                        isRegistered
                          ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                          : "bg-primary hover:bg-primary-dark"
                      }`}
                      disabled={isRegistered}
                      onClick={() => {
                        if (!isRegistered) {
                          setSelectedEvent(event)
                          setShowModal(true)
                        }
                      }}
                    >
                      {isRegistered ? "Already Registered" : "Register"}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {/* My Registrations */}
        {activeTab === "registered" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {registrations.map((registration) => (
              <Card key={registration.id} className="p-6 border-border">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold">{registration.eventName}</h3>
                    {/* //<p className="text-sm text-muted">{daysToEvent(registration.date)}</p> */}
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      registration.status === "registered"
                        ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        : registration.status === "attended"
                        ? "bg-green-500/10 text-green-400 border-green-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                    }
                  >
                    {registration.status}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      const event = upcomingEvents.find((e) => e.eventId === registration.eventId)
                      if (event) {
                        setSelectedEvent(event)
                        setShowModal(true)
                      }
                    }}
                  >
                    <Info className="w-4 h-4 mr-2" />
                    View Details
                  </Button>

                  {registration.status === "attended" && registration.certificateUrl && (
                    <Button size="sm" variant="outline" className="flex-1">
                      <Download className="w-4 h-4 mr-2" />
                      Certificate
                    </Button>
                  )}

                  {registration.status === "registered" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-red-400 hover:bg-red-500/10 bg-transparent"
                      onClick={() => handleCancelRegistration(registration.id)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Event Details Modal */}
        {showModal && selectedEvent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-lg shadow-lg w-full max-w-md p-6 relative">
              <h2 className="text-xl font-bold mb-4">{selectedEvent.eventName}</h2>
              <p className="text-muted mb-2">{selectedEvent.organizer}</p>
              <p className="mb-4">{selectedEvent.description}</p>
              <div className="flex justify-between text-sm mb-4 text-muted">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(selectedEvent.date).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {selectedEvent.venue}
                </div>
              </div>
              <Button
                className="w-full mb-2"
                disabled={registrations.some((r) => r.eventId === selectedEvent.eventId)}
                onClick={() => handleRegister(selectedEvent.eventId)}
              >
                {registrations.some((r) => r.eventId === selectedEvent.eventId)
                  ? "Already Registered"
                  : "Register"}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
