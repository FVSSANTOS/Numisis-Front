'use client'

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { ColumnDef } from "@tanstack/react-table"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable } from "@/components/ui/data-table"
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
import { ApiError } from "@/lib/http"
import { getSessionUser } from "@/lib/session"
import * as crud from "@/services/crud"
import type { Turma } from "@/types/turma"

const PAGE_SIZE = 10

export default function TurmasListPage() {
  const router = useRouter()
  const session = getSessionUser()
  // ADMIN vê todas as turmas; PROFESSOR/ALUNO veem só as suas (GET /api/turmas/me).
  // Criar/editar/excluir turma é só ADMIN (backend restringe assim); PROFESSOR
  // pode abrir o detalhe (aba "Alunos" pra lançar nota/falta), ALUNO não abre.
  const podeGerenciar = session?.role === "ADMIN"
  const podeAbrirDetalhe = session?.role === "ADMIN" || session?.role === "PROFESSOR"
  const entidade = session?.role === "ADMIN" ? "turmas" : "turmas/me"

  const [turmas, setTurmas] = useState<Turma[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const fetchPage = useCallback(
    (targetPage: number) => {
      crud
        .listarPaginado<Turma>(entidade, { page: targetPage, size: PAGE_SIZE })
        .then((result) => {
          setTurmas(result.content)
          setTotalPages(result.totalPages)
          setPage(result.page)
          setErrorMessage(null)
          setStatus("ready")
        })
        .catch((error) => {
          setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar turmas")
          setStatus("error")
        })
    },
    [entidade]
  )

  const reload = useCallback(
    (targetPage: number) => {
      setStatus("loading")
      fetchPage(targetPage)
    },
    [fetchPage]
  )

  useEffect(() => {
    fetchPage(0)
  }, [fetchPage])

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await crud.excluir("turmas", id)
        setDeletingId(null)
        reload(page)
      } catch (error) {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao excluir turma")
      }
    },
    [page, reload]
  )

  const columns = useMemo<ColumnDef<Turma>[]>(
    () => [
      {
        id: "disciplina",
        accessorKey: "disciplinaNome",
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
      ...(podeGerenciar
        ? [
            {
              id: "actions",
              header: "",
              enableHiding: false,
              enableGlobalFilter: false,
              cell: ({ row }: { row: { original: Turma } }) => {
                const turma = row.original
                return (
                  <div onClick={(event) => event.stopPropagation()}>
                    <AlertDialog
                      open={deletingId === turma.id}
                      onOpenChange={(open) => setDeletingId(open ? turma.id : null)}
                    >
                      <AlertDialogTrigger
                        render={<Button variant="ghost" size="icon-sm" aria-label="Excluir turma" />}
                      >
                        <Trash2 className="text-destructive" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir turma</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir esta turma
                            {turma.disciplinaNome ? ` de ${turma.disciplinaNome}` : ""}? Essa ação
                            não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(turma.id)}>
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )
              },
            } satisfies ColumnDef<Turma>,
          ]
        : []),
    ],
    [deletingId, handleDelete, podeGerenciar]
  )

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h2 className="text-sm font-semibold">Turmas</h2>
          <p className="text-xs text-muted-foreground">
            {session?.role === "ADMIN"
              ? "Gerencie as turmas da escola."
              : "Suas turmas."}
          </p>
        </div>
        {podeGerenciar && (
          <Button nativeButton={false} render={<Link href="/dashboard/turma/novo" />}>
            <Plus />
            Nova turma
          </Button>
        )}
      </div>

      <div className="p-4">
        {status === "loading" && (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-full" />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-destructive">{errorMessage}</p>
            <Button variant="outline" onClick={() => reload(page)}>
              Tentar novamente
            </Button>
          </div>
        )}

        {status === "ready" && (
          <>
            <DataTable
              columns={columns}
              data={turmas}
              searchPlaceholder="Buscar por disciplina, professor ou sala..."
              emptyMessage="Nenhuma turma cadastrada."
              onRowClick={
                podeAbrirDetalhe ? (turma) => router.push(`/dashboard/turma/${turma.id}`) : undefined
              }
            />

            <div className="flex items-center justify-end gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => reload(page - 1)}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= totalPages}
                onClick={() => reload(page + 1)}
              >
                Próxima
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
