import type { Role } from "@/types/usuario"

export interface LoginRequest {
  login: string
  senha: string
}

export interface LoginResponse {
  token: string
  tipo: string
  id: number
  login: string
  role: Role
}
