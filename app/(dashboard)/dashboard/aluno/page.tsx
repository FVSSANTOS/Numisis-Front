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
import type { AlunoDTO } from "@/types/aluno"

const ENTIDADE = "alunos"
const PAGE_SIZE = 10

export default function AlunosListPage() {
  const router = useRouter()
  const session = getSessionUser()
  // ALUNO só pode ver o próprio registro (GET /api/alunos/me) — não tem
  // permissão pra listar/gerenciar os demais alunos.
  const isAluno = session?.role === "ALUNO"

  const [alunos, setAlunos] = useState<AlunoDTO[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const fetchPage = useCallback(
    (targetPage: number) => {
      if (isAluno) {
        crud
          .buscarLogado<AlunoDTO>(ENTIDADE)
          .then((aluno) => {
            setAlunos([aluno])
            setTotalPages(1)
            setPage(0)
            setErrorMessage(null)
            setStatus("ready")
          })
          .catch((error) => {
            setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar seus dados")
            setStatus("error")
          })
        return
      }

      crud
        .listarPaginado<AlunoDTO>(ENTIDADE, { page: targetPage, size: PAGE_SIZE })
        .then((result) => {
          setAlunos(result.content)
          setTotalPages(result.totalPages)
          setPage(result.page)
          setErrorMessage(null)
          setStatus("ready")
        })
        .catch((error) => {
          setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar alunos")
          setStatus("error")
        })
    },
    [isAluno]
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
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao excluir aluno")
      }
    },
    [page, reload]
  )

  const columns = useMemo<ColumnDef<AlunoDTO>[]>(
    () => [
      {
        id: "nome",
        accessorKey: "nome",
        header: "Nome",
        meta: { label: "Nome" },
        cell: ({ getValue }) => <span className="font-medium">{getValue<string>()}</span>,
      },
      {
        id: "cursos",
        accessorFn: (aluno) => aluno.cursos.join(", "),
        header: "Cursos",
        meta: { label: "Cursos" },
        cell: ({ getValue }) =>
          getValue<string>() || <span className="text-muted-foreground">Sem matrícula</span>,
      },
      {
        id: "email",
        accessorKey: "email",
        header: "E-mail",
        meta: { label: "E-mail" },
      },
      {
        id: "telefone",
        accessorFn: (aluno) => aluno.telefones[0]?.numero ?? "",
        header: "Telefone",
        meta: { label: "Telefone" },
        cell: ({ getValue }) => getValue<string>() || "—",
      },
      ...(isAluno
        ? []
        : [
            {
              id: "actions",
              header: "",
              enableHiding: false,
              enableGlobalFilter: false,
              cell: ({ row }: { row: { original: AlunoDTO } }) => {
                const aluno = row.original
                return (
                  <div onClick={(event) => event.stopPropagation()}>
                    <AlertDialog
                      open={deletingId === aluno.id}
                      onOpenChange={(open) => setDeletingId(open ? aluno.id : null)}
                    >
                      <AlertDialogTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Excluir ${aluno.nome}`}
                          />
                        }
                      >
                        <Trash2 className="text-destructive" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir aluno</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir {aluno.nome}? Essa ação não pode ser
                            desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(aluno.id)}>
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )
              },
            } satisfies ColumnDef<AlunoDTO>,
          ]),
    ],
    [deletingId, handleDelete, isAluno]
  )

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h2 className="text-sm font-semibold">Alunos</h2>
          <p className="text-xs text-muted-foreground">
            {isAluno ? "Seus dados." : "Gerencie os alunos matriculados na escola."}
          </p>
        </div>
        {!isAluno && (
          <Button nativeButton={false} render={<Link href="/dashboard/aluno/novo" />}>
            <Plus />
            Novo aluno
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
              data={alunos}
              searchPlaceholder="Buscar aluno..."
              emptyMessage="Nenhum aluno cadastrado."
              onRowClick={(aluno) => router.push(`/dashboard/aluno/${aluno.id}`)}
            />

            {!isAluno && (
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
