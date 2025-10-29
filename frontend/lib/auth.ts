export const getToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token")
  }
  return null
}

export const setToken = (token: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token)
    // Set cookie with path and max-age for better persistence
    document.cookie = `token=${token}; path=/; SameSite=Lax; max-age=${8 * 60 * 60}`
  }
}

export const removeToken = (): void => {
  localStorage.removeItem("token")
  localStorage.removeItem("userRole")
  localStorage.removeItem("userName")
  localStorage.removeItem("selectedRole")
  document.cookie = `token=; path=/; max-age=0`
  document.cookie = `userRole=; path=/; max-age=0`
}

export const setRole = (role: string) => {
  const normalizedRole = role.trim().toLowerCase()
  localStorage.setItem("userRole", normalizedRole)
  document.cookie = `userRole=${normalizedRole}; path=/; SameSite=Lax; max-age=${8 * 60 * 60}`
}

export const getRole = () => {
  const role = localStorage.getItem("userRole")
  return role?.trim().toLowerCase() || null
}

export const setUserName = (name: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("userName", name)
  }
}

export const getUserName = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("userName")
  }
  return null
}

export const setAuthVerified = (value: boolean): void => {
  localStorage.setItem("authVerified", value ? "true" : "false")
}

export const isAuthVerified = (): boolean => {
  return localStorage.getItem("authVerified") === "true"
}


export const isAuthenticated = (): boolean => {
  return getToken() !== null && isAuthVerified()
}

export const logout = (): void => {
  removeToken()
  if (typeof window !== "undefined") {
    window.location.href = "/login"
  }
}