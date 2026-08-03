'use client'

import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type StatusHistorico = "APROVADO" | "REPROVADO" | "CURSANDO" | "TRANCADO"

interface HistoricoEscolar {
  ano: number
  semestre: number
  turma: string
  nota: number
  faltas: number
  situacao: StatusHistorico
}

const historico: HistoricoEscolar[] = [
  { ano: 2025, semestre: 2, turma: "Piano Avançado - Turma A", nota: 8.7, faltas: 1, situacao: "CURSANDO" },
  { ano: 2025, semestre: 1, turma: "Piano Intermediário - Turma B", nota: 9.2, faltas: 0, situacao: "APROVADO" },
  { ano: 2024, semestre: 2, turma: "Piano Básico - Turma C", nota: 5.4, faltas: 6, situacao: "REPROVADO" },
  { ano: 2024, semestre: 1, turma: "Teoria Musical - Turma A", nota: 7.8, faltas: 2, situacao: "APROVADO" },
]

const statusStyles: Record<StatusHistorico, string> = {
  APROVADO: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  REPROVADO: "bg-destructive/10 text-destructive",
  CURSANDO: "bg-primary/10 text-primary",
  TRANCADO: "bg-muted text-muted-foreground",
}

const statusLabels: Record<StatusHistorico, string> = {
  APROVADO: "Aprovado",
  REPROVADO: "Reprovado",
  CURSANDO: "Cursando",
  TRANCADO: "Trancado",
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

export default function HistoricoEscolarPage() {
  const [search, setSearch] = useState("")

  const filteredHistorico = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return historico
    return historico.filter((registro) =>
      registro.turma.toLowerCase().includes(term)
    )
  }, [search])

  return (
    <div className="flex flex-col gap-4">
      <div className="relative max-w-xs">
        <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar por turma..."
          aria-label="Buscar no histórico escolar"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-8"
        />
      </div>

      <Table>
        <TableCaption>Histórico escolar do aluno, por ano e semestre.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Ano</TableHead>
            <TableHead>Semestre</TableHead>
            <TableHead>Turma</TableHead>
            <TableHead className="text-right">Nota</TableHead>
            <TableHead className="text-right">Faltas</TableHead>
            <TableHead>Situação</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredHistorico.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                Nenhum registro encontrado.
              </TableCell>
            </TableRow>
          ) : (
            filteredHistorico.map((registro) => (
              <TableRow key={`${registro.ano}-${registro.semestre}-${registro.turma}`}>
                <TableCell>{registro.ano}</TableCell>
                <TableCell>{registro.semestre}º</TableCell>
                <TableCell>{registro.turma}</TableCell>
                <TableCell className="text-right">{registro.nota.toFixed(1)}</TableCell>
                <TableCell className="text-right">{registro.faltas}</TableCell>
                <TableCell>
                  <StatusBadge status={registro.situacao} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
