import { api } from "@/lib/http"
import { clearSession, setSession } from "@/lib/session"
import type { AuthResponse } from "@/types/api"
import type { LoginRequest, LoginResponse } from "@/types/auth"

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await api.post<AuthResponse<LoginResponse>>("/api/auth/login", payload)
 
  const { dado } = data
  setSession(dado.token, { id: dado.id, login: dado.login, role: dado.role })
  return dado
}

export function logout() {
  clearSession()
}
