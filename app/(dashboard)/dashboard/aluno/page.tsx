'use client'

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import * as alunoService from "@/services/alunoService"
import type { AlunoDTO } from "@/types/aluno"

const PAGE_SIZE = 10

export default function AlunosListPage() {
  const router = useRouter()
  const [alunos, setAlunos] = useState<AlunoDTO[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const fetchPage = useCallback((targetPage: number) => {
    alunoService
      .listar({ page: targetPage, size: PAGE_SIZE })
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

  const handleDelete = async (id: number) => {
    try {
      await alunoService.excluir(id)
      setDeletingId(null)
      reload(page)
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Erro ao excluir aluno")
    }
  }

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h2 className="text-sm font-semibold">Alunos</h2>
          <p className="text-xs text-muted-foreground">
            Gerencie os alunos matriculados na escola.
          </p>
        </div>
        <Button render={<Link href="/dashboard/aluno/novo" />}>
          <Plus />
          Novo aluno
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
            <Table>
              <TableCaption>
                {alunos.length} aluno(s) — página {page + 1} de {Math.max(totalPages, 1)}.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Cursos</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {alunos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-sm text-muted-foreground">
                      Nenhum aluno cadastrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  alunos.map((aluno) => (
                    <TableRow
                      key={aluno.id}
                      className="cursor-pointer"
                      onClick={() => router.push(`/dashboard/aluno/${aluno.id}`)}
                    >
                      <TableCell className="font-medium">{aluno.nome}</TableCell>
                      <TableCell>
                        {aluno.cursos.length > 0 ? (
                          aluno.cursos.join(", ")
                        ) : (
                          <span className="text-muted-foreground">Sem matrícula</span>
                        )}
                      </TableCell>
                      <TableCell>{aluno.email}</TableCell>
                      <TableCell>{aluno.telefones[0]?.numero ?? "—"}</TableCell>
                      <TableCell onClick={(event) => event.stopPropagation()}>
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
                                Tem certeza que deseja excluir {aluno.nome}? Essa ação não
                                pode ser desfeita.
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
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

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
