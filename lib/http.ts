import axios, { type AxiosError } from "axios"

import { clearSession, getToken } from "@/lib/session"

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
  headers: { "Content-Type": "application/json" },
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string }>) => {
    if (error.response?.status === 401) clearSession()

    const status = error.response?.status ?? 0
    const message =
      error.response?.data?.message ??
      error.response?.data?.error ??
      (error.response?.statusText || error.message)

    return Promise.reject(new ApiError(status, message))
  }
)
