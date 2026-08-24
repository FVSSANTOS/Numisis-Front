export type StatusHistorico = "APROVADO" | "REPROVADO" | "EM_ANDAMENTO"

export interface HistoricoDisciplina {
  id: number
  nota: number
  faltas: number
  ano: number | null
  semestre: number | null
  disciplina: string | null
  professorNome: string | null
  alunoId: number | null
  alunoNome: string | null
  situacao: StatusHistorico
}

export interface HistoricoDisciplinaPayload {
  id?: number
  aluno: { id: number }
  turma: { id: number }
  nota: number
  faltas: number
  situacao: StatusHistorico
}
