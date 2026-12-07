'use client'

import { useCallback, useEffect, useState } from "react"

import { ApiError } from "@/lib/http"
import * as crud from "@/services/crud"
import type {
  HistoricoDisciplina,
  HistoricoDisciplinaPayload,
  StatusHistorico,
} from "@/types/historico"

const ENTIDADE = "historicos-disciplinas"
// A chamada precisa da turma inteira, então a lista vem em uma página só.
const TAMANHO_TURMA = 1000

export interface AlunoDaTurma {
  id: number
  alunoId: number
  alunoNome: string
  nota1: string
  nota2: string
  faltas: number
  situacao: StatusHistorico
  saving: boolean
  savedRecently: boolean
  error: string | null
}

// Nota em branco significa "não lançada" (null), diferente de zero.
function notaParaTexto(nota: number | null | undefined) {
  return nota === null || nota === undefined ? "" : String(nota)
}

function textoParaNota(texto: string) {
  return texto.trim() === "" ? null : Number(texto)
}

function mapRegistro(registro: HistoricoDisciplina): AlunoDaTurma | null {
  if (registro.alunoId === null) return null
  return {
    id: registro.id,
    alunoId: registro.alunoId,
    alunoNome: registro.alunoNome ?? "—",
    nota1: notaParaTexto(registro.nota1),
    nota2: notaParaTexto(registro.nota2),
    faltas: registro.faltas,
    situacao: registro.situacao,
    saving: false,
    savedRecently: false,
    error: null,
  }
}

function listarAlunos(turmaId: number) {
  return crud.listarPaginado<HistoricoDisciplina>(`${ENTIDADE}/turma/${turmaId}`, {
    size: TAMANHO_TURMA,
  })
}

/** Alunos da turma com a edição de notas e situação. */
export function useAlunosDaTurma(turmaId: number) {
  const [alunos, setAlunos] = useState<AlunoDaTurma[]>([])
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const carregar = useCallback(() => {
    listarAlunos(turmaId)
      .then((result) => {
        setAlunos(
          result.content.map(mapRegistro).filter((aluno): aluno is AlunoDaTurma => aluno !== null)
        )
        setErrorMessage(null)
        setStatus("ready")
      })
      .catch((error) => {
        setErrorMessage(
          error instanceof ApiError ? error.message : "Erro ao carregar alunos da turma"
        )
        setStatus("error")
      })
  }, [turmaId])

  useEffect(() => {
    carregar()
  }, [carregar])

  const reload = useCallback(() => {
    setStatus("loading")
    carregar()
  }, [carregar])

  const atualizar = useCallback((id: number, patch: Partial<AlunoDaTurma>) => {
    setAlunos((atual) => atual.map((aluno) => (aluno.id === id ? { ...aluno, ...patch } : aluno)))
  }, [])

  // Atualiza só o total de faltas, sem descartar notas digitadas e não salvas.
  const atualizarFaltas = useCallback(async () => {
    const result = await listarAlunos(turmaId)
    const totais = new Map(result.content.map((registro) => [registro.id, registro.faltas]))
    setAlunos((atual) =>
      atual.map((aluno) => ({ ...aluno, faltas: totais.get(aluno.id) ?? aluno.faltas }))
    )
  }, [turmaId])

  const salvar = useCallback(
    async (aluno: AlunoDaTurma) => {
      atualizar(aluno.id, { saving: true, error: null })

      const payload: HistoricoDisciplinaPayload = {
        id: aluno.id,
        aluno: { id: aluno.alunoId },
        turma: { id: turmaId },
        nota1: textoParaNota(aluno.nota1),
        nota2: textoParaNota(aluno.nota2),
        situacao: aluno.situacao,
      }

      try {
        await crud.atualizar<HistoricoDisciplina>(ENTIDADE, aluno.id, payload)
        atualizar(aluno.id, { saving: false, savedRecently: true })
        setTimeout(() => atualizar(aluno.id, { savedRecently: false }), 1500)
      } catch (error) {
        atualizar(aluno.id, {
          saving: false,
          error: error instanceof ApiError ? error.message : "Erro ao salvar",
        })
      }
    },
    [turmaId, atualizar]
  )

  return { alunos, status, errorMessage, reload, atualizar, atualizarFaltas, salvar }
}
