export type Role = "ADMIN" | "PROFESSOR" | "ALUNO"

export interface Usuario {
  id: number
  login: string
  role: Role
}

export interface UsuarioPayload {
  login: string
  senha: string
  role: Role
}
