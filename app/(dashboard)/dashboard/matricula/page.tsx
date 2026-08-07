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
import type { Matricula } from "@/types/matricula"

const ENTIDADE = "matriculas"

export default function MatriculasListPage() {
  const router = useRouter()
  const [matriculas, setMatriculas] = useState<Matricula[]>([])
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const fetchMatriculas = useCallback(() => {
    crud
      .listarTodos<Matricula>(ENTIDADE)
      .then((result) => {
        setMatriculas(result)
        setErrorMessage(null)
        setStatus("ready")
      })
      .catch((error) => {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao carregar matrículas")
        setStatus("error")
      })
  }, [])

  const reload = useCallback(() => {
    setStatus("loading")
    fetchMatriculas()
  }, [fetchMatriculas])

  useEffect(() => {
    fetchMatriculas()
  }, [fetchMatriculas])

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await crud.excluir(ENTIDADE, id)
        setDeletingId(null)
        reload()
      } catch (error) {
        setErrorMessage(error instanceof ApiError ? error.message : "Erro ao excluir matrícula")
      }
    },
    [reload]
  )

  const columns = useMemo<ColumnDef<Matricula>[]>(
    () => [
      {
        id: "aluno",
        accessorKey: "alunoNome",
        header: "Aluno",
        meta: { label: "Aluno" },
        cell: ({ getValue }) => (
          <span className="font-medium">{getValue<string | null>() || "—"}</span>
        ),
      },
      {
        id: "curso",
        accessorKey: "cursoNome",
        header: "Curso",
        meta: { label: "Curso" },
        cell: ({ getValue }) => getValue<string | null>() || "—",
      },
      {
        id: "dataMatricula",
        accessorKey: "dataMatricula",
        header: "Data da matrícula",
        meta: { label: "Data da matrícula" },
      },
      {
        id: "situacao",
        accessorKey: "situacao",
        header: "Situação",
        meta: { label: "Situação" },
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const matricula = row.original
          return (
            <div onClick={(event) => event.stopPropagation()}>
              <AlertDialog
                open={deletingId === matricula.id}
                onOpenChange={(open) => setDeletingId(open ? matricula.id : null)}
              >
                <AlertDialogTrigger
                  render={
                    <Button variant="ghost" size="icon-sm" aria-label="Excluir matrícula" />
                  }
                >
                  <Trash2 className="text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir matrícula</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir a matrícula
                      {matricula.alunoNome ? ` de ${matricula.alunoNome}` : ""}
                      {matricula.cursoNome ? ` em ${matricula.cursoNome}` : ""}? Essa ação
                      não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(matricula.id)}>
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
          <h2 className="text-sm font-semibold">Matrículas</h2>
          <p className="text-xs text-muted-foreground">
            Gerencie as matrículas de alunos em cursos.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/matricula/novo" />}>
          <Plus />
          Nova matrícula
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
            <Button variant="outline" onClick={reload}>
              Tentar novamente
            </Button>
          </div>
        )}

        {status === "ready" && (
          <DataTable
            columns={columns}
            data={matriculas}
            searchPlaceholder="Buscar por aluno, curso ou situação..."
            emptyMessage="Nenhuma matrícula cadastrada."
            onRowClick={(matricula) => router.push(`/dashboard/matricula/${matricula.id}`)}
          />
        )}
      </div>
    </Card>
  )
}
