'use client'

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import type { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/ui/data-table"
import type { Turma } from "@/types/turma"

export default function TurmasPage({ turmas }: { turmas: Turma[] }) {
  const router = useRouter()
  const columns = useMemo<ColumnDef<Turma>[]>(
    () => [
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
        id: "sala",
        accessorKey: "sala",
        header: "Sala",
        meta: { label: "Sala" },
      },
      {
        id: "horario",
        accessorFn: (turma) => `${turma.horarioInicio} - ${turma.horarioTermino}`,
        header: "Horário",
        meta: { label: "Horário" },
      },
    ],
    []
  )

  return (
    <DataTable
      columns={columns}
      data={turmas}
      searchPlaceholder="Buscar por ano, semestre ou sala..."
      emptyMessage="Este professor ainda não leciona nenhuma turma."
      onRowClick={(turma) => router.push(`/dashboard/turma/${turma.id}`)}
    />
  )
}
