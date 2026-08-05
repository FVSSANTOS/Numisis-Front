export type Role = "ADMIN" | "PROFESSOR" | "ALUNO"

export interface Usuario {
  id: number
  login: string
  // Vem como hash BCrypt em toda resposta que inclua um Usuario — nunca renderizar
  // isso na UI; só existe no tipo pra permitir repassar o hash para outra chamada.
  senha: string
  role: Role
}

export interface UsuarioPayload {
  // Presente ao atualizar um Usuario já existente — sem isso, o cascade do Aluno
  // trata o objeto como novo e tenta inserir, colidindo com o login (unique).
  id?: number
  login: string
  senha: string
  role: Role
}
