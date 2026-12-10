'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"

import {
  atributosDoCampo,
  CampoLabel,
  ErroCampo,
  LegendaObrigatorios,
} from "@/components/form/campos"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { EntityCombobox } from "@/components/ui/entity-combobox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ApiError } from "@/lib/http"
import { mascaraCpf } from "@/lib/mascaras"
import * as crud from "@/services/crud"
import type { AlunoDTO } from "@/types/aluno"
import type { Curso } from "@/types/curso"
import type { Matricula, MatriculaPayload } from "@/types/matricula"

export const matriculaFormSchema = z.object({
  alunoId: z.string().trim().min(1, { message: "Aluno é obrigatório" }),
  cursoId: z.string().trim().min(1, { message: "Curso é obrigatório" }),
  dataMatricula: z.string().trim().min(1, { message: "Data da matrícula é obrigatória" }),
  situacao: z.string().trim().min(1, { message: "Situação é obrigatória" }),
})

export type MatriculaFormValues = z.infer<typeof matriculaFormSchema>

const ENTIDADE = "matriculas"

const emptyValues: MatriculaFormValues = {
  alunoId: "",
  cursoId: "",
  dataMatricula: "",
  situacao: "",
}

function mapMatriculaToForm(matricula: Matricula): MatriculaFormValues {
  return {
    alunoId: matricula.alunoId !== null ? String(matricula.alunoId) : "",
    cursoId: matricula.cursoId !== null ? String(matricula.cursoId) : "",
    dataMatricula: matricula.dataMatricula ?? "",
    situacao: matricula.situacao ?? "",
  }
}

function buildPayload(values: MatriculaFormValues): MatriculaPayload {
  return {
    aluno: { id: Number(values.alunoId) },
    curso: { id: Number(values.cursoId) },
    dataMatricula: values.dataMatricula,
    situacao: values.situacao,
  }
}

interface MatriculaFormProps {
  mode: "create" | "edit"
  matriculaId?: number
}

export default function MatriculaForm({ mode, matriculaId }: MatriculaFormProps) {
  const router = useRouter()
  const [loadStatus, setLoadStatus] = useState<"loading" | "error" | "ready">(
    mode === "edit" ? "loading" : "ready"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const [alunos, setAlunos] = useState<AlunoDTO[]>([])
  const [cursos, setCursos] = useState<Curso[]>([])

  const form = useForm<MatriculaFormValues>({
    resolver: zodResolver(matriculaFormSchema),
    defaultValues: emptyValues,
  })
  const {
    register,
    control,
    formState: { errors },
  } = form

  const alunoIdSelecionado = useWatch({ control, name: "alunoId" })
  const alunoSelecionado = alunos.find((aluno) => String(aluno.id) === alunoIdSelecionado)

  useEffect(() => {
    crud
      .listarPaginado<AlunoDTO>("alunos", { size: 200 })
      .then((result) => setAlunos(result.content))
      .catch(() => setAlunos([]))

    crud
      .listarPaginado<Curso>("cursos", { size: 200 })
      .then((result) => setCursos(result.content))
      .catch(() => setCursos([]))
  }, [])

  useEffect(() => {
    if (mode !== "edit" || !matriculaId) return
    let cancelled = false

    crud
      .buscarPorId<Matricula>(ENTIDADE, matriculaId)
      .then((matricula) => {
        if (cancelled) return
        form.reset(mapMatriculaToForm(matricula))
        setLoadStatus("ready")
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(error instanceof ApiError ? error.message : "Erro ao carregar matrícula")
        setLoadStatus("error")
      })

    return () => {
      cancelled = true
    }
  }, [mode, matriculaId, form])

  const onSubmit = async (values: MatriculaFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      if (mode === "create") {
        await crud.criar<Matricula>(ENTIDADE, payload)
      } else if (matriculaId) {
        await crud.atualizar<Matricula>(ENTIDADE, matriculaId, { ...payload, id: matriculaId })
      }
      router.push("/dashboard/matricula")
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Erro ao salvar matrícula")
    }
  }

  if (loadStatus === "loading") {
    return (
      <div className="flex min-h-40 items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (loadStatus === "error") {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-sm text-destructive">{loadError}</p>
        <Button variant="outline" onClick={() => router.push("/dashboard/matricula")}>
          Voltar para a lista
        </Button>
      </div>
    )
  }

  return (
    <FormProvider {...form}>
      <form noValidate
        onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Card className="gap-0 overflow-hidden py-0">
          <CardContent className="flex flex-col gap-5 py-6">
            <div className="grid grid-cols-12 gap-x-4 gap-y-5">
              <div className="col-span-12 md:col-span-6">
                <CampoLabel htmlFor="alunoId">Aluno</CampoLabel>
                <Controller
                  control={control}
                  name="alunoId"
                  render={({ field }) => (
                    <EntityCombobox
                      id="alunoId"
                        invalid={Boolean(errors.alunoId)}
                      value={field.value}
                      onChange={field.onChange}
                      options={alunos.map((aluno) => ({ value: String(aluno.id), label: aluno.nome }))}
                      placeholder="Buscar aluno..."
                      emptyMessage="Nenhum aluno encontrado."
                    />
                  )}
                />
                <ErroCampo id="alunoId" mensagem={errors.alunoId?.message} />
              </div>

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="cpfAluno" className="mb-1.5">
                  CPF do aluno
                </Label>
                <Input
                  id="cpfAluno"
                  value={mascaraCpf(alunoSelecionado?.cpf ?? "")}
                  placeholder="Selecione um aluno"
                  disabled
                  readOnly
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <CampoLabel htmlFor="cursoId">Curso</CampoLabel>
                <Controller
                  control={control}
                  name="cursoId"
                  render={({ field }) => (
                    <EntityCombobox
                      id="cursoId"
                        invalid={Boolean(errors.cursoId)}
                      value={field.value}
                      onChange={field.onChange}
                      options={cursos.map((curso) => ({ value: String(curso.id), label: curso.nome }))}
                      placeholder="Buscar curso..."
                      emptyMessage="Nenhum curso encontrado."
                    />
                  )}
                />
                <ErroCampo id="cursoId" mensagem={errors.cursoId?.message} />
              </div>

              <div className="col-span-6">
                <CampoLabel htmlFor="dataMatricula">Data da matrícula</CampoLabel>
                <Input id="dataMatricula" type="date" {...register("dataMatricula")} {...atributosDoCampo("dataMatricula", errors.dataMatricula)} />
                <ErroCampo id="dataMatricula" mensagem={errors.dataMatricula?.message} />
              </div>

              <div className="col-span-6">
                <CampoLabel htmlFor="situacao">Situação</CampoLabel>
                <Controller
                  control={control}
                  name="situacao"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="situacao"
                        className="w-full"
                        {...atributosDoCampo("situacao", errors.situacao)}
                      >
                        <SelectValue placeholder="Selecione a situação" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativa">Ativa</SelectItem>
                        <SelectItem value="trancada">Trancada</SelectItem>
                        <SelectItem value="inativa">Inativa</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <ErroCampo id="situacao" mensagem={errors.situacao?.message} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <LegendaObrigatorios />
          {Object.keys(errors).length > 0 && (
            <p className="text-sm text-destructive" role="alert">
              Há campos em branco ou inválidos.
            </p>
          )}
          {saveError && (
            <p className="text-sm text-destructive" role="alert">
              {saveError}
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/matricula")}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
            Salvar
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
