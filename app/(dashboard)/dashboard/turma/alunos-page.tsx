'use client'

import { useCallback, useEffect, useMemo, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Check, Loader2, Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/http"
import * as crud from "@/services/crud"
import type {
  HistoricoDisciplina,
  HistoricoDisciplinaPayload,
  StatusHistorico,
} from "@/types/historico"

const ENTIDADE = "historicos-disciplinas"

const situacaoLabels: Record<StatusHistorico, string> = {
  EM_ANDAMENTO: "Em andamento",
  APROVADO: "Aprovado",
  REPROVADO: "Reprovado",
}

interface LinhaAluno {
  id: number
  alunoId: number
  alunoNome: string
  nota: string
  faltas: number
  situacao: StatusHistorico
  saving: boolean
  savedRecently: boolean
  error: string | null
}

function mapRegistro(registro: HistoricoDisciplina): LinhaAluno | null {
  if (registro.alunoId === null) return null
  return {
    id: registro.id,
    alunoId: registro.alunoId,
    alunoNome: registro.alunoNome ?? "—",
    nota: registro.nota !== null && registro.nota !== undefined ? String(registro.nota) : "",
    faltas: registro.faltas ?? 0,
    situacao: registro.situacao,
    saving: false,
    savedRecently: false,
    error: null,
  }
}

export default function AlunosDaTurma({ turmaId }: { turmaId: number }) {
  const [linhas, setLinhas] = useState<LinhaAluno[]>([])
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const fetchAlunos = useCallback(() => {
    crud
      .listarPaginado<HistoricoDisciplina>(`${ENTIDADE}/turma/${turmaId}`, { size: 100 })
      .then((result) => {
        const mapeadas = result.content
          .map(mapRegistro)
          .filter((linha): linha is LinhaAluno => linha !== null)
        setLinhas(mapeadas)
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

  const reload = useCallback(() => {
    setStatus("loading")
    fetchAlunos()
  }, [fetchAlunos])

  useEffect(() => {
    fetchAlunos()
  }, [fetchAlunos])

  const atualizarLinha = useCallback((id: number, patch: Partial<LinhaAluno>) => {
    setLinhas((atual) => atual.map((linha) => (linha.id === id ? { ...linha, ...patch } : linha)))
  }, [])

  const salvar = useCallback(
    async (linha: LinhaAluno, overrides: Partial<Pick<LinhaAluno, "nota" | "faltas" | "situacao">> = {}) => {
      const alvo = { ...linha, ...overrides }
      atualizarLinha(linha.id, { saving: true, error: null })

      const payload: HistoricoDisciplinaPayload = {
        id: linha.id,
        aluno: { id: linha.alunoId },
        turma: { id: turmaId },
        nota: alvo.nota.trim() === "" ? 0 : Number(alvo.nota),
        faltas: alvo.faltas,
        situacao: alvo.situacao,
      }

      try {
        await crud.atualizar<HistoricoDisciplina>(ENTIDADE, linha.id, payload)
        atualizarLinha(linha.id, {
          nota: alvo.nota,
          faltas: alvo.faltas,
          situacao: alvo.situacao,
          saving: false,
          savedRecently: true,
          error: null,
        })
        setTimeout(() => atualizarLinha(linha.id, { savedRecently: false }), 1500)
      } catch (error) {
        atualizarLinha(linha.id, {
          saving: false,
          error: error instanceof ApiError ? error.message : "Erro ao salvar",
        })
      }
    },
    [turmaId, atualizarLinha]
  )

  const columns = useMemo<ColumnDef<LinhaAluno>[]>(
    () => [
      {
        id: "aluno",
        accessorKey: "alunoNome",
        header: "Aluno",
        meta: { label: "Aluno" },
        cell: ({ getValue }) => <span className="font-medium">{getValue<string>()}</span>,
      },
      {
        id: "nota",
        header: "Nota",
        meta: { label: "Nota" },
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const linha = row.original
          return (
            <Input
              type="number"
              step="0.1"
              className="w-24"
              value={linha.nota}
              onChange={(event) => atualizarLinha(linha.id, { nota: event.target.value })}
            />
          )
        },
      },
      {
        id: "situacao",
        header: "Situação",
        meta: { label: "Situação" },
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const linha = row.original
          return (
            <Select
              value={linha.situacao}
              onValueChange={(value) =>
                atualizarLinha(linha.id, { situacao: value as StatusHistorico })
              }
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(situacaoLabels) as StatusHistorico[]).map((valor) => (
                  <SelectItem key={valor} value={valor}>
                    {situacaoLabels[valor]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        },
      },
      {
        id: "faltas",
        header: () => <span className="block text-right">Faltas</span>,
        meta: { label: "Faltas" },
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const linha = row.original
          return (
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Remover falta de ${linha.alunoNome}`}
                disabled={linha.saving || linha.faltas === 0}
                onClick={() => salvar(linha, { faltas: linha.faltas - 1 })}
              >
                <Minus />
              </Button>
              <span className="w-6 text-right tabular-nums">{linha.faltas}</span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Adicionar falta para ${linha.alunoNome}`}
                disabled={linha.saving}
                onClick={() => salvar(linha, { faltas: linha.faltas + 1 })}
              >
                <Plus />
              </Button>
            </div>
          )
        },
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const linha = row.original
          return (
            <div className="flex items-center justify-end gap-2">
              {linha.error && <span className="text-xs text-destructive">{linha.error}</span>}
              <Button
                type="button"
                size="sm"
                variant={linha.savedRecently ? "outline" : "default"}
                disabled={linha.saving}
                onClick={() => salvar(linha)}
              >
                {linha.saving && <Loader2 className="animate-spin" />}
                {!linha.saving && linha.savedRecently && <Check />}
                Salvar
              </Button>
            </div>
          )
        },
      },
    ],
    [atualizarLinha, salvar]
  )

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-sm text-destructive">{errorMessage}</p>
        <Button variant="outline" onClick={reload}>
          Tentar novamente
        </Button>
      </div>
    )
  }

  return (
    <DataTable
      columns={columns}
      data={linhas}
      searchPlaceholder="Buscar aluno..."
      emptyMessage="Nenhum aluno matriculado nesta turma."
    />
  )
}
