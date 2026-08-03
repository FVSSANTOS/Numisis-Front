export interface Telefone {
  id: number
  numero: string
  tipo: string
}

export interface TelefonePayload {
  numero: string
  tipo: string
  pessoa: { id: number }
}
