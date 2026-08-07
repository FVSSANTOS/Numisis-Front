import type { DadosBancarios } from "@/types/dados-bancarios"
import type { Endereco } from "@/types/endereco"
import type { Telefone, TelefoneEmbedded } from "@/types/telefone"
import type { Turma } from "@/types/turma"
import type { UsuarioPayload } from "@/types/usuario"

export interface ProfessorDTO {
  id: number
  nome: string
  cpf: string
  idade: number
  dataNascimento: string | null
  email: string
  cargaHoraria: string
  endereco: Endereco | null
  telefones: Telefone[]
  dadosBancarios: DadosBancarios | null
  turmas: Turma[]
  usuarioLogin: string | null
  usuarioID: number | null
}

export interface ProfessorPayload {
  id?: number
  nome: string
  cpf: string
  idade: number
  dataNascimento?: string
  email?: string
  endereco?: Endereco
  cargaHoraria?: string
  dadosBancarios?: DadosBancarios
  telefones?: TelefoneEmbedded[]
  usuario?: UsuarioPayload
}

export interface ProfessorCompleto extends ProfessorPayload {
  id: number
  telefones: Telefone[]
}
