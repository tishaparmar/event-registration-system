"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Navbar from "@/components/navbar"
import { getToken, getRole } from "@/lib/auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, CheckCircle, XCircle, Users, Calendar, Bell } from "lucide-react"
import Toast from "@/components/toast-notification"
import NotificationPanel from "@/components/notification-panel"

interface User {
  userId: number
  name: string
  email: string
  role: string
  created_at: string
}

interface Event {
  eventId: number
  eventName: string
  date: string
  venue: string
  description: string
  status: "pending" | "approved" | "rejected"
  organizerName: string
  organizerId: number
  registrations: number
  created_at: string
}

export default function AdminDashboard() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [authChecked, setAuthChecked] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  useEffect(() => {
    const token = getToken()
    const role = getRole()?.toLowerCase()

    if (!token || role !== "admin") {
      router.push("/login")
      return
    }

    fetchData()
    setAuthChecked(true)
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const token = getToken()
      const headers = { Authorization: `Bearer ${token}` }
      const baseURL = process.env.NEXT_PUBLIC_API_URL

      const [usersRes, eventsRes] = await Promise.all([
        fetch(`${baseURL}/admin/users`, { headers }),
        fetch(`${baseURL}/admin/events`, { headers }),
      ])

      if (usersRes.ok) {
        const usersData = await usersRes.json()
        const normalizedUsers = usersData.data.map((u: User) => ({
          ...u,
          role: u.role.toLowerCase()
        }))
        setUsers(normalizedUsers)
      }

      if (eventsRes.ok) {
        const eventsData = await eventsRes.json()
        setEvents(eventsData.data || [])
      }
    } catch (error) {
      setToast({ message: "Failed to load data", type: "error" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEventApproval = async (eventId: number, approved: boolean) => {
    try {
      const token = getToken()
      const baseURL = process.env.NEXT_PUBLIC_API_URL

      const response = await fetch(
        `${baseURL}/admin/events/${eventId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: approved ? "approved" : "rejected" }),
        }
      )

      if (response.ok) {
        setToast({ message: `Event ${approved ? "approved" : "rejected"}`, type: "success" })
        fetchData()
        setSelectedEvent(null) // close modal after action
      } else {
        setToast({ message: "Failed to update event", type: "error" })
      }
    } catch (error) {
      setToast({ message: "An error occurred", type: "error" })
    }
  }

  if (!authChecked || isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar role="admin" />
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar role="admin" />

      {showNotifications && <NotificationPanel onClose={() => setShowNotifications(false)} />}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">Total Users</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
              <Users className="w-8 h-8 text-primary opacity-50" />
            </div>
          </Card>

          <Card className="p-6 border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">Total Events</p>
                <p className="text-2xl font-bold">{events.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-primary opacity-50" />
            </div>
          </Card>

          <Card className="p-6 border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">Pending Events</p>
                <p className="text-2xl font-bold">{events.filter((e) => e.status === "pending").length}</p>
              </div>
              <Calendar className="w-8 h-8 opacity-50" />
            </div>
          </Card>

          <Card className="p-6 border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">Approved Events</p>
                <p className="text-2xl font-bold">{events.filter((e) => e.status === "approved").length}</p>
              </div>
              <Calendar className="w-8 h-8 opacity-50" />
            </div>
          </Card>
        </div>

        {/* Users Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Users</h2>
          <Card className="border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-card border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Role</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.userId} className="border-b border-border hover:bg-card/50 transition">
                      <td className="px-6 py-4 text-sm">{user.name}</td>
                      <td className="px-6 py-4 text-sm text-muted">{user.email}</td>
                      <td className="px-6 py-4 text-sm">
                        <Badge variant="outline" className="capitalize">{user.role}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted">{new Date(user.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Events Section */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Events Pending Approval</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <Card key={event.eventId} className="p-6 border-border">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold">{event.eventName}</h3>
                    <p className="text-sm text-muted">by {event.organizerName}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">{event.status}</Badge>
                </div>

                <div className="space-y-2 mb-4 text-sm">
                  <p><span className="text-muted">Date:</span> {new Date(event.date).toLocaleDateString()}</p>
                  <p><span className="text-muted">Venue:</span> {event.venue}</p>
                  <p><span className="text-muted">Registrations:</span> {event.registrations}</p>
                </div>

                <Button
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white mb-2"
                  onClick={() => setSelectedEvent(event)}
                >
                  View Details
                </Button>

                {/* Modal for Event Details */}
                {selectedEvent?.eventId === event.eventId && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <Card className="p-6 max-w-lg w-full relative">
                      <h3 className="text-xl font-bold mb-2">{selectedEvent.eventName}</h3>
                      <p className="text-muted mb-2">by {selectedEvent.organizerName}</p>
                      <p className="mb-4">{selectedEvent.description}</p>
                      <div className="space-y-2 text-sm mb-4">
                        <p><span className="text-muted">Date:</span> {new Date(selectedEvent.date).toLocaleDateString()}</p>
                        <p><span className="text-muted">Venue:</span> {selectedEvent.venue}</p>
                        <p><span className="text-muted">Registrations:</span> {selectedEvent.registrations}</p>
                      </div>

                      {selectedEvent.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                            onClick={() => handleEventApproval(selectedEvent.eventId, true)}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" /> Approve
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 bg-transparent"
                            onClick={() => handleEventApproval(selectedEvent.eventId, false)}
                          >
                            <XCircle className="w-4 h-4 mr-2" /> Reject
                          </Button>
                        </div>
                      )}

                      <Button
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white"
                        onClick={() => setSelectedEvent(null)}
                      >
                        X
                      </Button>
                    </Card>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
