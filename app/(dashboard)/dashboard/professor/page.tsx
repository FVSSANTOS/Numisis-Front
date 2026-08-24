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
import type { ProfessorDTO } from "@/types/professor"

const ENTIDADE = "professores"
const PAGE_SIZE = 10

export default function ProfessoresListPage() {
  const router = useRouter()
  const session = getSessionUser()
  // PROFESSOR só pode ver o próprio registro (GET /api/professores/me) — não
  // tem permissão pra listar/gerenciar os demais professores.
  const isProfessor = session?.role === "PROFESSOR"

  const [professores, setProfessores] = useState<ProfessorDTO[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const fetchPage = useCallback(
    (targetPage: number) => {
      if (isProfessor) {
        crud
          .buscarLogado<ProfessorDTO>(ENTIDADE)
          .then((professor) => {
            setProfessores([professor])
            setTotalPages(1)
            setPage(0)
            setErrorMessage(null)
            setStatus("ready")
          })
          .catch((error) => {
            setErrorMessage(
              error instanceof ApiError ? error.message : "Erro ao carregar seus dados"
            )
            setStatus("error")
          })
        return
      }

      crud
        .listarPaginado<ProfessorDTO>(ENTIDADE, { page: targetPage, size: PAGE_SIZE })
        .then((result) => {
          setProfessores(result.content)
          setTotalPages(result.totalPages)
          setPage(result.page)
          setErrorMessage(null)
          setStatus("ready")
        })
        .catch((error) => {
          setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar professores")
          setStatus("error")
        })
    },
    [isProfessor]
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
        await crud.excluir(ENTIDADE, id)
        setDeletingId(null)
        reload(page)
      } catch (error) {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao excluir professor")
      }
    },
    [page, reload]
  )

  const columns = useMemo<ColumnDef<ProfessorDTO>[]>(
    () => [
      {
        id: "nome",
        accessorKey: "nome",
        header: "Nome",
        meta: { label: "Nome" },
        cell: ({ getValue }) => <span className="font-medium">{getValue<string>()}</span>,
      },
      {
        id: "email",
        accessorKey: "email",
        header: "E-mail",
        meta: { label: "E-mail" },
      },
      {
        id: "telefone",
        accessorFn: (professor) => professor.telefones[0]?.numero ?? "",
        header: "Telefone",
        meta: { label: "Telefone" },
        cell: ({ getValue }) => getValue<string>() || "—",
      },
      {
        id: "cargaHoraria",
        accessorKey: "cargaHoraria",
        header: "Carga Horária",
        meta: { label: "Carga Horária" },
        cell: ({ getValue }) => getValue<string>() || "—",
      },
      ...(isProfessor
        ? []
        : [
            {
              id: "actions",
              header: "",
              enableHiding: false,
              enableGlobalFilter: false,
              cell: ({ row }: { row: { original: ProfessorDTO } }) => {
                const professor = row.original
                return (
                  <div onClick={(event) => event.stopPropagation()}>
                    <AlertDialog
                      open={deletingId === professor.id}
                      onOpenChange={(open) => setDeletingId(open ? professor.id : null)}
                    >
                      <AlertDialogTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Excluir ${professor.nome}`}
                          />
                        }
                      >
                        <Trash2 className="text-destructive" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir professor</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir {professor.nome}? Essa ação não
                            pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(professor.id)}>
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )
              },
            } satisfies ColumnDef<ProfessorDTO>,
          ]),
    ],
    [deletingId, handleDelete, isProfessor]
  )

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h2 className="text-sm font-semibold">Professores</h2>
          <p className="text-xs text-muted-foreground">
            {isProfessor ? "Seus dados." : "Gerencie os professores da escola."}
          </p>
        </div>
        {!isProfessor && (
          <Button nativeButton={false} render={<Link href="/dashboard/professor/novo" />}>
            <Plus />
            Novo professor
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
              data={professores}
              searchPlaceholder="Buscar professor..."
              emptyMessage="Nenhum professor cadastrado."
              onRowClick={(professor) => router.push(`/dashboard/professor/${professor.id}`)}
            />

            {!isProfessor && (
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
            )}
          </>
        )}
      </div>
    </Card>
  )
}
