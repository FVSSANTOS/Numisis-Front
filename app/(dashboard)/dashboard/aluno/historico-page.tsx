'use client'

import { useCallback, useEffect, useMemo, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Plus, Trash2 } from "lucide-react"

import { CampoLabel, ErroCampo, mensagemObrigatorio } from "@/components/form/campos"
import { FrequenciaDialog } from "@/components/frequencia-dialog"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { DataTable } from "@/components/ui/data-table"
import { EntityCombobox } from "@/components/ui/entity-combobox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { ApiError } from "@/lib/http"
import * as crud from "@/services/crud"
import type {
  HistoricoDisciplina,
  HistoricoDisciplinaPayload,
  StatusHistorico,
} from "@/types/historico"
import type { Turma } from "@/types/turma"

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

const ENTIDADE = "historicos-disciplinas"

function colunaNota(
  campo: "nota1" | "nota2",
  label: string
): ColumnDef<HistoricoDisciplina> {
  return {
    id: campo,
    accessorKey: campo,
    header: () => <span className="block text-right">{label}</span>,
    meta: { label },
    cell: ({ getValue }) => (
      <span className="block text-right">{getValue<number | null>()?.toFixed(1) ?? "—"}</span>
    ),
  }
}

export default function HistoricoEscolarPage({
  alunoId,
  readOnly = false,
}: {
  alunoId: number
  readOnly?: boolean
}) {
  const [historico, setHistorico] = useState<HistoricoDisciplina[]>([])
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const [turmas, setTurmas] = useState<Turma[]>([])
  const [turmaId, setTurmaId] = useState("")
  const [situacao, setSituacao] = useState<StatusHistorico>("EM_ANDAMENTO")
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchHistorico = useCallback(() => {
    // ALUNO não tem permissão pra .../aluno/{id} (aceitaria qualquer id) — usa o
    // .../me, que resolve o próprio aluno via JWT.
    const request = readOnly
      ? crud.listarPaginado<HistoricoDisciplina>(`${ENTIDADE}/me`, { size: 100 })
      : crud.listarPaginado<HistoricoDisciplina>(`${ENTIDADE}/aluno/${alunoId}`, { size: 100 })

    request
      .then((result) => {
        setHistorico(result.content)
        setErrorMessage(null)
        setStatus("ready")
      })
      .catch((error) => {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar histórico")
        setStatus("error")
      })
  }, [alunoId, readOnly])

  const reload = useCallback(() => {
    setStatus("loading")
    fetchHistorico()
  }, [fetchHistorico])

  useEffect(() => {
    fetchHistorico()
  }, [fetchHistorico])

  useEffect(() => {
    if (readOnly) return
    crud
      .listarPaginado<Turma>("turmas", { size: 200 })
      .then((result) => setTurmas(result.content))
      .catch(() => setTurmas([]))
  }, [readOnly])

  const turmaOptions = useMemo(
    () =>
      turmas.map((turma) => ({
        value: String(turma.id),
        label: `${turma.disciplinaNome ?? "Disciplina não vinculada"} — ${
          turma.professorNome ?? "sem professor"
        } (${turma.ano}/${turma.semestre}º)`,
      })),
    [turmas]
  )

  const handleMatricular = async () => {
    setFormError(null)

    if (!turmaId) {
      setFormError(mensagemObrigatorio)
      return
    }

    const payload: HistoricoDisciplinaPayload = {
      aluno: { id: alunoId },
      turma: { id: Number(turmaId) },
      nota1: null,
      nota2: null,
      situacao,
    }

    setSubmitting(true)
    try {
      await crud.criar<HistoricoDisciplina>(ENTIDADE, payload)
      setTurmaId("")
      setSituacao("EM_ANDAMENTO")
      reload()
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Erro ao matricular na turma")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await crud.excluir(ENTIDADE, id)
        setDeletingId(null)
        reload()
      } catch (error) {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao remover histórico")
      }
    },
    [reload]
  )

  const columns = useMemo<ColumnDef<HistoricoDisciplina>[]>(
    () => [
      {
        id: "disciplina",
        accessorKey: "disciplina",
        header: "Disciplina",
        meta: { label: "Disciplina" },
        cell: ({ getValue }) => (
          <span className="font-medium">{getValue<string | null>() || "—"}</span>
        ),
      },
      {
        id: "professor",
        accessorKey: "professorNome",
        header: "Professor",
        meta: { label: "Professor" },
        cell: ({ getValue }) => getValue<string | null>() || "—",
      },
      {
        id: "ano",
        accessorKey: "ano",
        header: "Ano",
        meta: { label: "Ano" },
        cell: ({ getValue }) => getValue<number | null>() ?? "—",
      },
      {
        id: "semestre",
        accessorKey: "semestre",
        header: "Semestre",
        meta: { label: "Semestre" },
        cell: ({ getValue }) => {
          const semestre = getValue<number | null>()
          return semestre !== null ? `${semestre}º` : "—"
        },
      },
      colunaNota("nota1", "Nota 1"),
      colunaNota("nota2", "Nota 2"),
      {
        id: "faltas",
        accessorKey: "faltas",
        header: () => <span className="block text-right">Faltas</span>,
        meta: { label: "Faltas" },
        cell: ({ row }) => (
          <div className="flex justify-end">
            <FrequenciaDialog
              historicoId={row.original.id}
              faltas={row.original.faltas}
              titulo={row.original.disciplina ?? "Disciplina não vinculada"}
            />
          </div>
        ),
      },
      {
        id: "situacao",
        accessorFn: (registro) => statusLabels[registro.situacao],
        header: "Situação",
        meta: { label: "Situação" },
        cell: ({ row }) => <StatusBadge status={row.original.situacao} />,
      },
      ...(readOnly
        ? []
        : [
            {
              id: "actions",
              header: "",
              enableHiding: false,
              enableGlobalFilter: false,
              cell: ({ row }: { row: { original: HistoricoDisciplina } }) => {
                const registro = row.original
                return (
                  <div onClick={(event) => event.stopPropagation()}>
                    <AlertDialog
                      open={deletingId === registro.id}
                      onOpenChange={(open) => setDeletingId(open ? registro.id : null)}
                    >
                      <AlertDialogTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Remover matrícula na turma"
                          />
                        }
                      >
                        <Trash2 className="text-destructive" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remover matrícula na turma</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja remover este histórico
                            {registro.disciplina ? ` de ${registro.disciplina}` : ""}? Essa ação
                            não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(registro.id)}>
                            Remover
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )
              },
            } satisfies ColumnDef<HistoricoDisciplina>,
          ]),
    ],
    [deletingId, handleDelete, readOnly]
  )

  return (
    <div className="flex flex-col gap-6">
      {!readOnly && (
      <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4">
        <div>
          <h3 className="text-sm font-semibold">Matricular em turma</h3>
          <p className="text-xs text-muted-foreground">
            É matriculando o aluno numa turma que ele fica vinculado à disciplina dessa
            turma — não existe mais um vínculo direto entre curso e disciplina.
          </p>
        </div>

        <div className="grid grid-cols-12 items-end gap-x-4 gap-y-3">
          <div className="col-span-12 md:col-span-7">
            <CampoLabel htmlFor="turmaId">Turma</CampoLabel>
            <EntityCombobox
              id="turmaId"
              invalid={formError === mensagemObrigatorio}
              value={turmaId}
              onChange={setTurmaId}
              options={turmaOptions}
              placeholder="Buscar turma..."
              emptyMessage="Nenhuma turma encontrada."
            />
            {formError === mensagemObrigatorio && (
              <ErroCampo id="turmaId" mensagem="Selecione uma turma" />
            )}
          </div>

          <div className="col-span-8 md:col-span-4">
            <CampoLabel htmlFor="situacao">Situação</CampoLabel>
            <Select
              value={situacao}
              onValueChange={(value) => setSituacao(value as StatusHistorico)}
            >
              <SelectTrigger id="situacao" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EM_ANDAMENTO">Em andamento</SelectItem>
                <SelectItem value="APROVADO">Aprovado</SelectItem>
                <SelectItem value="REPROVADO">Reprovado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-4 md:col-span-1">
            <Button
              type="button"
              className="w-full"
              onClick={handleMatricular}
              disabled={submitting}
              aria-label="Matricular na turma"
            >
              <Plus />
            </Button>
          </div>
        </div>

        {formError && formError !== mensagemObrigatorio && (
          <p className="text-xs text-destructive" role="alert">
            {formError}
          </p>
        )}
      </div>
      )}

      {status === "loading" && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm text-destructive">{errorMessage}</p>
          <Button variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </div>
      )}

      {status === "ready" && (
        <DataTable
          columns={columns}
          data={historico}
          searchPlaceholder="Buscar por disciplina ou situação..."
          emptyMessage="Nenhum registro encontrado."
        />
      )}
    </div>
  )
}
