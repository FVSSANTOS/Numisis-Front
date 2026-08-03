import { apiFetch } from "@/lib/http"
import { clearSession, setSession } from "@/lib/session"
import type { AuthResponse } from "@/types/api"
import type { LoginRequest, LoginResponse } from "@/types/auth"

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const response = await apiFetch<AuthResponse<LoginResponse>>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  })

  const { dado } = response
  setSession(dado.token, { id: dado.id, login: dado.login, role: dado.role })
  return dado
}

export function logout() {
  clearSession()
}
