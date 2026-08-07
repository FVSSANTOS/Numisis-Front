export interface Turma {
  id: number
  ano: number
  semestre: number
  sala: string
  horarioInicio: string
  horarioTermino: string
  disciplinaId: number | null
  disciplinaNome: string | null
  professorId: number | null
  professorNome: string | null
}

export interface TurmaPayload {
  id?: number
  ano: number
  semestre: number
  sala: string
  horarioInicio: string
  horarioTermino: string
  disciplina: { id: number }
  professor: { id: number }
}
