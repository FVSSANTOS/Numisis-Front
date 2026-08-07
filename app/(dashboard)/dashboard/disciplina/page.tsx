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
import * as crud from "@/services/crud"
import type { DisciplinaDTO } from "@/types/disciplina"

const ENTIDADE = "disciplinas"
const PAGE_SIZE = 10

export default function DisciplinasListPage() {
  const router = useRouter()
  const [disciplinas, setDisciplinas] = useState<DisciplinaDTO[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const fetchPage = useCallback((targetPage: number) => {
    crud
      .listarPaginado<DisciplinaDTO>(ENTIDADE, { page: targetPage, size: PAGE_SIZE })
      .then((result) => {
        setDisciplinas(result.content)
        setTotalPages(result.totalPages)
        setPage(result.page)
        setErrorMessage(null)
        setStatus("ready")
      })
      .catch((error) => {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar disciplinas")
        setStatus("error")
      })
  }, [])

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
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao excluir disciplina")
      }
    },
    [page, reload]
  )

  const columns = useMemo<ColumnDef<DisciplinaDTO>[]>(
    () => [
      {
        id: "nome",
        accessorKey: "nome",
        header: "Nome",
        meta: { label: "Nome" },
        cell: ({ getValue }) => <span className="font-medium">{getValue<string>()}</span>,
      },
      {
        id: "descricao",
        accessorKey: "descricao",
        header: "Descrição",
        meta: { label: "Descrição" },
        cell: ({ getValue }) => getValue<string>() || "—",
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const disciplina = row.original
          return (
            <div onClick={(event) => event.stopPropagation()}>
              <AlertDialog
                open={deletingId === disciplina.id}
                onOpenChange={(open) => setDeletingId(open ? disciplina.id : null)}
              >
                <AlertDialogTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Excluir ${disciplina.nome}`}
                    />
                  }
                >
                  <Trash2 className="text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir disciplina</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir {disciplina.nome}? Essa ação não
                      pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(disciplina.id)}>
                      Excluir
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )
        },
      },
    ],
    [deletingId, handleDelete]
  )

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h2 className="text-sm font-semibold">Disciplinas</h2>
          <p className="text-xs text-muted-foreground">
            Gerencie as disciplinas oferecidas pela escola.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/disciplina/novo" />}>
          <Plus />
          Nova disciplina
        </Button>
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
              data={disciplinas}
              searchPlaceholder="Buscar disciplina..."
              emptyMessage="Nenhuma disciplina cadastrada."
              onRowClick={(disciplina) => router.push(`/dashboard/disciplina/${disciplina.id}`)}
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
