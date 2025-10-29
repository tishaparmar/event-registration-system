export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long")
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter")
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter")
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number")
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

export const validateEventForm = (data: any): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {}

  if (!data.eventName || data.eventName.trim().length === 0) {
    errors.eventName = "Event name is required"
  }

  if (!data.date) {
    errors.date = "Date is required"
  } else if (new Date(data.date) < new Date()) {
    errors.date = "Event date must be in the future"
  }

  if (!data.venue || data.venue.trim().length === 0) {
    errors.venue = "Venue is required"
  }

  if (!data.description || data.description.trim().length === 0) {
    errors.description = "Description is required"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}
