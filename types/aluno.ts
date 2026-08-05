import type { Endereco } from "@/types/endereco"
import type { Telefone, TelefoneEmbedded } from "@/types/telefone"
import type { UsuarioPayload } from "@/types/usuario"

export interface AlunoDTO {
  id: number
  nome: string
  cpf: string
  idade: number
  dataNascimento: string | null
  nomePai: string | null
  nomeMae: string | null
  telefones: Telefone[]
  email: string
  condicaoEspecial: string
  alergia: string
  cursos: string[]
  endereco: Endereco | null
  usuarioLogin: string | null
  usuarioID: number | null
}

export interface AlunoPayload {
  id?: number
  nome: string
  cpf: string
  idade: number
  dataNascimento?: string
  email?: string
  endereco?: Endereco
  usuario?: UsuarioPayload
  nomeMae?: string
  nomePai?: string
  condicaoEspecial: string
  alergia: string
  telefones?: TelefoneEmbedded[]
}

export interface AlunoCompleto extends AlunoPayload {
  id: number
  telefones: Telefone[]
}
