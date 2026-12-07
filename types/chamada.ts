export type StatusPresenca = "PRESENTE" | "FALTA" | "FALTA_JUSTIFICADA"

export interface PresencaChamada {
  historicoId: number
  alunoId: number | null
  alunoNome: string | null
  status: StatusPresenca
  observacao: string | null
}

export interface Chamada {
  turmaId: number
  data: string
  realizada: boolean
  registradoEm: string | null
  presencas: PresencaChamada[]
}

export interface ChamadaResumo {
  data: string
  presentes: number
  faltas: number
}

export interface ChamadaPayload {
  presencas: { historicoId: number; status: StatusPresenca; observacao: string | null }[]
}

export interface Frequencia {
  historicoId: number
  totalAulas: number
  faltas: number
  faltasJustificadas: number
  presencas: { data: string; status: StatusPresenca; observacao: string | null }[]
}
