export interface Matricula {
  id: number
  dataMatricula: string
  situacao: string
  alunoId: number | null
  cursoId: number | null
  alunoNome: string | null
  cursoNome: string | null
}

export interface MatriculaPayload {
  id?: number
  dataMatricula: string
  situacao: string
  aluno: { id: number }
  curso: { id: number }
}
