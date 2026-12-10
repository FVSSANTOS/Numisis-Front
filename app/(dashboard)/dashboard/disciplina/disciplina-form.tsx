'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { FormProvider, useForm } from "react-hook-form"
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/http"
import * as crud from "@/services/crud"
import type { DisciplinaDTO, DisciplinaPayload } from "@/types/disciplina"

export const disciplinaFormSchema = z.object({
  nome: z.string().trim().min(1, { message: "Nome é obrigatório" }),
  descricao: z.string().trim().min(1, { message: "Descrição é obrigatória" }),
})

export type DisciplinaFormValues = z.infer<typeof disciplinaFormSchema>

const ENTIDADE = "disciplinas"

const emptyValues: DisciplinaFormValues = {
  nome: "",
  descricao: "",
}

function mapDisciplinaToForm(disciplina: DisciplinaDTO): DisciplinaFormValues {
  return {
    nome: disciplina.nome ?? "",
    descricao: disciplina.descricao ?? "",
  }
}

function buildPayload(values: DisciplinaFormValues): DisciplinaPayload {
  return {
    nome: values.nome,
    descricao: values.descricao,
  }
}

interface DisciplinaFormProps {
  mode: "create" | "edit"
  disciplinaId?: number
}

export default function DisciplinaForm({ mode, disciplinaId }: DisciplinaFormProps) {
  const router = useRouter()
  const [loadStatus, setLoadStatus] = useState<"loading" | "error" | "ready">(
    mode === "edit" ? "loading" : "ready"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const form = useForm<DisciplinaFormValues>({
    resolver: zodResolver(disciplinaFormSchema),
    defaultValues: emptyValues,
  })
  const {
    register,
    formState: { errors },
  } = form

  useEffect(() => {
    if (mode !== "edit" || !disciplinaId) return
    let cancelled = false

    crud
      .buscarPorId<DisciplinaDTO>(ENTIDADE, disciplinaId)
      .then((disciplina) => {
        if (cancelled) return
        form.reset(mapDisciplinaToForm(disciplina))
        setLoadStatus("ready")
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(error instanceof ApiError ? error.message : "Erro ao carregar disciplina")
        setLoadStatus("error")
      })

    return () => {
      cancelled = true
    }
  }, [mode, disciplinaId, form])

  const onSubmit = async (values: DisciplinaFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      if (mode === "create") {
        await crud.criar<DisciplinaDTO>(ENTIDADE, payload)
      } else if (disciplinaId) {
        await crud.atualizar<DisciplinaDTO>(ENTIDADE, disciplinaId, {
          ...payload,
          id: disciplinaId,
        })
      }
      router.push("/dashboard/disciplina")
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Erro ao salvar disciplina")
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
        <Button variant="outline" onClick={() => router.push("/dashboard/disciplina")}>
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
            <div>
              <CampoLabel htmlFor="nome">Nome</CampoLabel>
              <Input id="nome" placeholder="Nome da disciplina" {...register("nome")} {...atributosDoCampo("nome", errors.nome)} />
              <ErroCampo id="nome" mensagem={errors.nome?.message} />
            </div>

            <div>
              <CampoLabel htmlFor="descricao">Descrição</CampoLabel>
              <Textarea
                id="descricao"
                placeholder="Descrição da disciplina"
                rows={4}
                {...register("descricao")}
                {...atributosDoCampo("descricao", errors.descricao)}
              />
              <ErroCampo id="descricao" mensagem={errors.descricao?.message} />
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
            onClick={() => router.push("/dashboard/disciplina")}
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
