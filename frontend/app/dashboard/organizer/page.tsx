"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardNavbar from "@/components/dashboard-navbar"
import { getToken, getRole } from "@/lib/auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Plus, Edit2, Trash2, Users, Bell, CheckCircle, XCircle, Eye } from "lucide-react"
import Toast from "@/components/toast-notification"
import NotificationPanel from "@/components/notification-panel"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface Event {
  eventId: number
  eventName: string
  date: string
  venue: string
  description: string
  status: "pending" | "approved" | "rejected"
  registrations: number
}

interface Registrant {
  registrationId: number
  participantId: number
  participantName: string
  participantEmail: string
  status: string
  attended: boolean
  registeredAt: string
}

export default function OrganizerDashboard() {
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [registrants, setRegistrants] = useState<Registrant[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [showRegistrants, setShowRegistrants] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)
  const [formData, setFormData] = useState({
    eventName: "",
    date: "",
    venue: "",
    description: "",
  })

  // ✅ Protect page & fetch events
  useEffect(() => {
    const check = async () => {
      const token = getToken()
      const role = getRole()

      if (!token) {
        router.push("/login")
        return
      }

      if (role !== "organizer") {
        router.push("/")
        return
      }

      await fetchEvents()
    }

    check()
  }, [])

  const fetchEvents = async () => {
    try {
      const token = getToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/my-events`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setEvents(data.data || [])
      } else {
        const err = await response.json()
        setToast({ message: err.msg || "Failed to load events", type: "error" })
      }
    } catch {
      setToast({ message: "Failed to load events", type: "error" })
    } finally {
      setIsLoading(false)
    }
  }

  const fetchRegistrants = async (eventId: number) => {
    try {
      const token = getToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/${eventId}/registrants`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setRegistrants(data.data || [])
      } else {
        const err = await response.json()
        setToast({ message: err.msg || "Failed to load registrants", type: "error" })
      }
    } catch {
      setToast({ message: "Failed to load registrants", type: "error" })
    }
  }

  // ✅ Handle edit event
  const handleEditEvent = (event: Event) => {
    setEditingEvent(event)
    const localDate = new Date(event.date).toISOString().slice(0, 16)
    setFormData({
      eventName: event.eventName,
      date: localDate,
      venue: event.venue,
      description: event.description,
    })
    setShowForm(true)
  }

  // ✅ Create new event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = getToken()
      const payload = { ...formData, date: new Date(formData.date).toISOString() }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        setToast({ message: "Event created successfully!", type: "success" })
        setFormData({ eventName: "", date: "", venue: "", description: "" })
        setShowForm(false)
        fetchEvents()
      } else {
        const err = await response.json()
        setToast({ message: err.msg || "Failed to create event", type: "error" })
      }
    } catch {
      setToast({ message: "An error occurred", type: "error" })
    }
  }

  // ✅ Update event
  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingEvent) return
    try {
      const token = getToken()
      const payload = { ...formData, date: new Date(formData.date).toISOString() }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/${editingEvent.eventId}/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        setToast({ message: "Event updated successfully!", type: "success" })
        setFormData({ eventName: "", date: "", venue: "", description: "" })
        setShowForm(false)
        setEditingEvent(null)
        fetchEvents()
      } else {
        const err = await response.json()
        setToast({ message: err.msg || "Failed to update event", type: "error" })
      }
    } catch {
      setToast({ message: "An error occurred", type: "error" })
    }
  }

  // ✅ Cancel event
  const handleDeleteEvent = async (eventId: number) => {
    if (!confirm("Are you sure you want to cancel this event?")) return
    try {
      const token = getToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/${eventId}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setToast({ message: "Event cancelled successfully", type: "success" })
        fetchEvents()
      } else {
        const err = await response.json()
        setToast({ message: err.msg || "Failed to cancel event", type: "error" })
      }
    } catch {
      setToast({ message: "An error occurred", type: "error" })
    }
  }

  // ✅ Mark attendance
  const handleMarkAttendance = async (registrationId: number, attended: boolean) => {
    try {
      const token = getToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/registration/${registrationId}/attendance`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ attended }),
      })

      if (response.ok) {
        setToast({ message: `Attendance ${attended ? "marked" : "unmarked"}`, type: "success" })
        if (selectedEvent) fetchRegistrants(selectedEvent.eventId)
      } else {
        const err = await response.json()
        setToast({ message: err.msg || "Failed to update attendance", type: "error" })
      }
    } catch {
      setToast({ message: "An error occurred", type: "error" })
    }
  }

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

      {showNotifications && <NotificationPanel onClose={() => setShowNotifications(false)} />}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Manage Your Events</h1>
            <p className="text-muted">Create and manage your events</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowNotifications(true)} className="gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </Button>
            <Button className="bg-primary hover:bg-primary-dark" onClick={() => { setShowForm(!showForm); setEditingEvent(null); setFormData({ eventName: "", date: "", venue: "", description: "" }) }}>
              <Plus className="w-4 h-4 mr-2" />
              New Event
            </Button>
          </div>
        </div>

        {/* Event Form */}
        {showForm && (
          <Card className="p-6 border-border mb-8">
            <h2 className="text-xl font-bold mb-4">{editingEvent ? "Edit Event" : "Create New Event"}</h2>
            <form onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eventName">Event Name</Label>
                  <Input
                    id="eventName"
                    placeholder="Tech Conference 2024"
                    value={formData.eventName}
                    onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="datetime-local"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue">Venue</Label>
                <Input
                  id="venue"
                  placeholder="Convention Center, City"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  placeholder="Event description..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-card border border-border rounded-md text-foreground placeholder-muted focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={4}
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-primary hover:bg-primary-dark">
                  {editingEvent ? "Update Event" : "Create Event"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingEvent(null); setFormData({ eventName: "", date: "", venue: "", description: "" }) }}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => (
            <Card key={event.eventId} className="p-6 border-border">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold">{event.eventName}</h3>
                  <p className="text-sm text-muted">{event.venue}</p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    event.status === "pending"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      : event.status === "approved"
                        ? "bg-green-500/10 text-green-400 border-green-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                  }
                >
                  {event.status}
                </Badge>
              </div>
              <p className="text-sm text-muted mb-4">{event.description}</p>
              <div className="flex items-center gap-4 mb-4 text-sm">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4 text-primary" />
                  <span>{event.registrations} registered</span>
                </div>
                <div className="text-muted">{new Date(event.date).toLocaleDateString()}</div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 bg-transparent" onClick={() => handleEditEvent(event)}>
                  <Edit2 className="w-4 h-4 mr-2" /> Edit
                </Button>
                <Button size="sm" variant="outline" className="flex-1 bg-transparent" onClick={() => { setSelectedEvent(event); fetchRegistrants(event.eventId); setShowRegistrants(true) }}>
                  <Eye className="w-4 h-4 mr-2" /> View Registrants
                </Button>
                <Button size="sm" variant="outline" className="flex-1 text-red-400 hover:bg-red-500/10 bg-transparent" onClick={() => handleDeleteEvent(event.eventId)}>
                  <Trash2 className="w-4 h-4 mr-2" /> Cancel Event
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {events.length === 0 && !showForm && (
          <Card className="p-12 border-border text-center">
            <p className="text-muted mb-4">No events created yet</p>
            <Button className="bg-primary hover:bg-primary-dark" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" /> Create Your First Event
            </Button>
          </Card>
        )}
      </main>

      {/* Registrants Dialog */}
      <Dialog open={showRegistrants} onOpenChange={setShowRegistrants}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Registrants for {selectedEvent?.eventName}</DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[60vh]">
            {registrants.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No registrants yet</p>
            ) : (
              <div className="space-y-4">
                {registrants.map((registrant) => (
                  <Card key={registrant.registrationId} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">{registrant.participantName}</h4>
                        <p className="text-sm text-muted-foreground">{registrant.participantEmail}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline">{registrant.status}</Badge>
                          <Badge variant="outline" className={registrant.attended ? "bg-green-500/10 text-green-400" : "bg-gray-500/10 text-gray-400"}>
                            {registrant.attended ? "Attended" : "Not Attended"}
                          </Badge>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleMarkAttendance(registrant.registrationId, !registrant.attended)}>
                        {registrant.attended ? "Unmark" : "Mark"} Attendance
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Toast Notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
