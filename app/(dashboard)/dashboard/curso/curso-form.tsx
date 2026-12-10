'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { FormProvider, useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"

import { LegendaObrigatorios } from "@/components/form/campos"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ApiError } from "@/lib/http"
import * as crud from "@/services/crud"
import type { Curso, CursoPayload } from "@/types/curso"

import DadosCurso from "./curso-page"

export const cursoFormSchema = z.object({
  nome: z.string().trim().min(1, { message: "Nome é obrigatório" }),
  descricao: z.string().trim().min(1, { message: "Descrição é obrigatória" }),
})

export type CursoFormValues = z.infer<typeof cursoFormSchema>

const ENTIDADE = "cursos"

const emptyValues: CursoFormValues = {
  nome: "",
  descricao: "",
}

function mapCursoToForm(curso: Curso): CursoFormValues {
  return {
    nome: curso.nome ?? "",
    descricao: curso.descricao ?? "",
  }
}

function buildPayload(values: CursoFormValues): CursoPayload {
  return {
    nome: values.nome,
    descricao: values.descricao,
  }
}

interface CursoFormProps {
  mode: "create" | "edit"
  cursoId?: number
}

export default function CursoForm({ mode, cursoId }: CursoFormProps) {
  const router = useRouter()
  const [loadStatus, setLoadStatus] = useState<"loading" | "error" | "ready">(
    mode === "edit" ? "loading" : "ready"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const form = useForm<CursoFormValues>({
    resolver: zodResolver(cursoFormSchema),
    defaultValues: emptyValues,
  })
  const {
    formState: { errors },
  } = form

  useEffect(() => {
    if (mode !== "edit" || !cursoId) return
    let cancelled = false

    crud
      .buscarPorId<Curso>(ENTIDADE, cursoId)
      .then((curso) => {
        if (cancelled) return
        form.reset(mapCursoToForm(curso))
        setLoadStatus("ready")
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(error instanceof ApiError ? error.message : "Erro ao carregar curso")
        setLoadStatus("error")
      })

    return () => {
      cancelled = true
    }
  }, [mode, cursoId, form])

  const onSubmit = async (values: CursoFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      if (mode === "create") {
        await crud.criar<Curso>(ENTIDADE, payload)
      } else if (cursoId) {
        await crud.atualizar<Curso>(ENTIDADE, cursoId, { ...payload, id: cursoId })
      }
      router.push("/dashboard/curso")
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Erro ao salvar curso")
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
        <Button variant="outline" onClick={() => router.push("/dashboard/curso")}>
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
          <CardContent className="py-6">
            <DadosCurso />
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
          <Button type="button" variant="outline" onClick={() => router.push("/dashboard/curso")}>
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
