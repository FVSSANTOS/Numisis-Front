export type StatusHistorico = "APROVADO" | "REPROVADO" | "EM_ANDAMENTO"

export interface HistoricoDisciplina {
  id: number
  nota: number
  faltas: number
  ano: number
  semestre: number
  situacao: StatusHistorico
}
