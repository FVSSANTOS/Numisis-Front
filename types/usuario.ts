export type Role = "ADMIN" | "PROFESSOR" | "ALUNO"

export interface Usuario {
  id: number
  login: string
  role: Role
}

export interface UsuarioPayload {
  // Presente ao atualizar um Usuario já existente — sem isso, o cascade do Aluno
  // trata o objeto como novo e tenta inserir, colidindo com o login (unique).
  id?: number
  login: string
  // Omitida ao atualizar sem trocar a senha.
  senha?: string
  role: Role
}
