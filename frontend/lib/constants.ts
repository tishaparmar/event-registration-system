export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/signup",
    LOGOUT: "/auth/logout",
  },
  EVENTS: {
    LIST: "/events",
    CREATE: "/events",
    UPDATE: (id: string) => `/events/${id}`,
    DELETE: (id: string) => `/events/${id}`,
  },
  REGISTRATIONS: {
    LIST: "/registrations",
    CREATE: "/registrations",
    CANCEL: (id: string) => `/registrations/${id}`,
  },
  ADMIN: {
    USERS: "/admin/users",
    EVENTS: "/admin/events",
    UPDATE_EVENT: (id: string) => `/admin/events/${id}`,
  },
}

export const ROLES = {
  ADMIN: "admin",
  ORGANIZER: "organizer",
  PARTICIPANT: "participant",
}

export const EVENT_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
}

export const REGISTRATION_STATUS = {
  REGISTERED: "registered",
  ATTENDED: "attended",
  CANCELLED: "cancelled",
}
