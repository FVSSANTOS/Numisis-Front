import { clearSession, getToken } from "@/lib/session"

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "")

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json()
    if (typeof body?.message === "string") return body.message
    if (typeof body?.error === "string") return body.error
  } catch {
    // corpo vazio ou não-JSON — ignora e usa o fallback abaixo
  }
  return response.statusText || `Erro ${response.status}`
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers = new Headers(init.headers)
  headers.set("Content-Type", "application/json")
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const response = await fetch(`${API_URL}${path}`, { ...init, headers })

  if (!response.ok) {
    if (response.status === 401) clearSession()
    throw new ApiError(response.status, await extractErrorMessage(response))
  }

  if (response.status === 204) return undefined as T

  return (await response.json()) as T
}
