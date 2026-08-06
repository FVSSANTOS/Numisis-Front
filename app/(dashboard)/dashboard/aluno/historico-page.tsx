'use client'

import { useCallback, useEffect, useMemo, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable } from "@/components/ui/data-table"
import { cn } from "@/lib/utils"
import { ApiError } from "@/lib/http"
import * as crud from "@/services/crud"
import type { HistoricoDisciplina, StatusHistorico } from "@/types/historico"

const statusStyles: Record<StatusHistorico, string> = {
  APROVADO: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  REPROVADO: "bg-destructive/10 text-destructive",
  EM_ANDAMENTO: "bg-primary/10 text-primary",
}

const statusLabels: Record<StatusHistorico, string> = {
  APROVADO: "Aprovado",
  REPROVADO: "Reprovado",
  EM_ANDAMENTO: "Em andamento",
}

function StatusBadge({ status }: { status: StatusHistorico }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusStyles[status]
      )}
    >
      {statusLabels[status]}
    </span>
  )
}

export default function HistoricoEscolarPage({ alunoId }: { alunoId: number }) {
  const [historico, setHistorico] = useState<HistoricoDisciplina[]>([])
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const fetchHistorico = useCallback(() => {
    crud
      .listarPaginado<HistoricoDisciplina>(`historicos-disciplinas/aluno/${alunoId}`, {
        size: 100,
      })
      .then((result) => {
        setHistorico(result.content)
        setErrorMessage(null)
        setStatus("ready")
      })
      .catch((error) => {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar histórico")
        setStatus("error")
      })
  }, [alunoId])

  const reload = useCallback(() => {
    setStatus("loading")
    fetchHistorico()
  }, [fetchHistorico])

  useEffect(() => {
    fetchHistorico()
  }, [fetchHistorico])

  const columns = useMemo<ColumnDef<HistoricoDisciplina>[]>(
    () => [
      {
        id: "nome",
        accessorKey: "disciplina",
        header: "Nome",
        meta: { label: "Nome" },
        cell: ({ getValue }) => <span className="font-medium">{getValue<string>()}</span>,
      },
      {
        id: "ano",
        accessorKey: "ano",
        header: "Ano",
        meta: { label: "Ano" },
      },
      {
        id: "semestre",
        accessorKey: "semestre",
        header: "Semestre",
        meta: { label: "Semestre" },
        cell: ({ getValue }) => `${getValue<number>()}º`,
      },
      {
        id: "nota",
        accessorKey: "nota",
        header: () => <span className="block text-right">Nota</span>,
        meta: { label: "Nota" },
        cell: ({ getValue }) => (
          <span className="block text-right">{getValue<number>().toFixed(1)}</span>
        ),
      },
      {
        id: "faltas",
        accessorKey: "faltas",
        header: () => <span className="block text-right">Faltas</span>,
        meta: { label: "Faltas" },
        cell: ({ getValue }) => <span className="block text-right">{getValue<number>()}</span>,
      },
      {
        id: "situacao",
        accessorFn: (registro) => statusLabels[registro.situacao],
        header: "Situação",
        meta: { label: "Situação" },
        cell: ({ row }) => <StatusBadge status={row.original.situacao} />,
      },
    ],
    []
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
      data={historico}
      searchPlaceholder="Buscar por disciplina, ano, semestre ou situação..."
      emptyMessage="Nenhum registro encontrado."
    />
  )
}
