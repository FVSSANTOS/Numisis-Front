'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Controller, FormProvider, useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"

import { AbasFormulario, contarErros, ResumoPendencias } from "@/components/form/abas"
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
import { ApiError } from "@/lib/http"
import { getSessionUser } from "@/lib/session"
import * as crud from "@/services/crud"
import type { DisciplinaDTO } from "@/types/disciplina"
import type { ProfessorDTO } from "@/types/professor"
import type { Turma, TurmaPayload } from "@/types/turma"

import AlunosDaTurma from "./alunos-page"

export const turmaFormSchema = z.object({
  ano: z.string().trim().min(1, { message: "Ano é obrigatório" }),
  semestre: z.string().trim().min(1, { message: "Semestre é obrigatório" }),
  sala: z.string().trim().min(1, { message: "Sala é obrigatória" }),
  horarioInicio: z.string().trim().min(1, { message: "Horário de início é obrigatório" }),
  horarioTermino: z.string().trim().min(1, { message: "Horário de término é obrigatório" }),
  disciplinaId: z.string().trim().min(1, { message: "Disciplina é obrigatória" }),
  professorId: z.string().trim().min(1, { message: "Professor é obrigatório" }),
})

export type TurmaFormValues = z.infer<typeof turmaFormSchema>

const ENTIDADE = "turmas"

const emptyValues: TurmaFormValues = {
  ano: "",
  semestre: "",
  sala: "",
  horarioInicio: "",
  horarioTermino: "",
  disciplinaId: "",
  professorId: "",
}

function mapTurmaToForm(turma: Turma): TurmaFormValues {
  return {
    ano: turma.ano !== null && turma.ano !== undefined ? String(turma.ano) : "",
    semestre: turma.semestre !== null && turma.semestre !== undefined ? String(turma.semestre) : "",
    sala: turma.sala ?? "",
    horarioInicio: turma.horarioInicio ?? "",
    horarioTermino: turma.horarioTermino ?? "",
    disciplinaId: turma.disciplinaId !== null ? String(turma.disciplinaId) : "",
    professorId: turma.professorId !== null ? String(turma.professorId) : "",
  }
}

function buildPayload(values: TurmaFormValues): TurmaPayload {
  return {
    ano: Number(values.ano),
    semestre: Number(values.semestre),
    sala: values.sala,
    horarioInicio: values.horarioInicio,
    horarioTermino: values.horarioTermino,
    disciplina: { id: Number(values.disciplinaId) },
    professor: { id: Number(values.professorId) },
  }
}

const tabs = [
  { id: "dados", label: "Dados" },
  { id: "alunos", label: "Alunos" },
] as const

type TabId = (typeof tabs)[number]["id"]

const tabFields: Record<TabId, (keyof TurmaFormValues)[]> = {
  dados: ["ano", "semestre", "sala", "horarioInicio", "horarioTermino", "disciplinaId", "professorId"],
  alunos: [],
}

interface TurmaFormProps {
  mode: "create" | "edit"
  turmaId?: number
}

export default function TurmaForm({ mode, turmaId }: TurmaFormProps) {
  const router = useRouter()
  const session = getSessionUser()
  // PROFESSOR só pode abrir turmas que já leciona (o backend garante isso em
  // GET /api/turmas/{id}), e só pra visualizar — quem edita/exclui turma é ADMIN.
  const readOnly = session?.role === "PROFESSOR"

  const [activeTab, setActiveTab] = useState<TabId>("dados")
  const [loadStatus, setLoadStatus] = useState<"loading" | "error" | "ready">(
    mode === "edit" ? "loading" : "ready"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [turmaAtual, setTurmaAtual] = useState<Turma | null>(null)

  const [disciplinas, setDisciplinas] = useState<DisciplinaDTO[]>([])
  const [professores, setProfessores] = useState<ProfessorDTO[]>([])

  const form = useForm<TurmaFormValues>({
    resolver: zodResolver(turmaFormSchema),
    defaultValues: emptyValues,
    // Na edição os erros aparecem ao abrir, então precisam sumir já ao digitar.
    mode: mode === "edit" ? "onChange" : "onSubmit",
  })
  const {
    register,
    control,
    formState: { errors },
  } = form

  const availableTabs = tabs
    .filter((tab) => tab.id !== "alunos" || mode === "edit")
    .map((tab) => ({
      ...tab,
      pendencias: tabFields[tab.id].reduce((total, campo) => total + contarErros(errors[campo]), 0),
    }))

  // Cadastro antigo incompleto: aponta o que falta assim que a tela abre.
  useEffect(() => {
    if (mode === "edit" && loadStatus === "ready" && !readOnly) form.trigger()
  }, [mode, loadStatus, readOnly, form])

  useEffect(() => {
    // PROFESSOR não pode criar turma — nem entra no formulário de criação
    // digitando a URL direto.
    if (readOnly && mode === "create") {
      router.replace("/dashboard/turma")
    }
  }, [readOnly, mode, router])

  useEffect(() => {
    // Essas listas só alimentam os comboboxes de "trocar disciplina/professor" —
    // PROFESSOR não edita a turma, e GET /api/disciplinas e /api/professores são
    // ADMIN only, então nem vale a pena chamar (só ia dar 403).
    if (readOnly) return

    crud
      .listarPaginado<DisciplinaDTO>("disciplinas", { size: 200 })
      .then((result) => setDisciplinas(result.content))
      .catch(() => setDisciplinas([]))

    crud
      .listarPaginado<ProfessorDTO>("professores", { size: 200 })
      .then((result) => setProfessores(result.content))
      .catch(() => setProfessores([]))
  }, [readOnly])

  useEffect(() => {
    if (mode !== "edit" || !turmaId) return
    let cancelled = false

    crud
      .buscarPorId<Turma>(ENTIDADE, turmaId)
      .then((turma) => {
        if (cancelled) return
        form.reset(mapTurmaToForm(turma))
        setTurmaAtual(turma)
        setLoadStatus("ready")
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(error instanceof ApiError ? error.message : "Erro ao carregar turma")
        setLoadStatus("error")
      })

    return () => {
      cancelled = true
    }
  }, [mode, turmaId, form])

  const onSubmit = async (values: TurmaFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      if (mode === "create") {
        await crud.criar<Turma>(ENTIDADE, payload)
      } else if (turmaId) {
        await crud.atualizar<Turma>(ENTIDADE, turmaId, { ...payload, id: turmaId })
      }
      router.push("/dashboard/turma")
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Erro ao salvar turma")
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
        <Button variant="outline" onClick={() => router.push("/dashboard/turma")}>
          Voltar para a lista
        </Button>
      </div>
    )
  }

  return (
    <FormProvider {...form}>
      <form noValidate
        onSubmit={form.handleSubmit(onSubmit, () => setActiveTab("dados"))} className="flex flex-col gap-4">
        <Card className="gap-0 overflow-hidden py-0">
          <AbasFormulario abas={availableTabs} ativa={activeTab} onChange={setActiveTab} />
          <CardContent className="py-6">
            {activeTab === "dados" && readOnly && (
              <div className="grid grid-cols-12 gap-x-4 gap-y-5">
                {[
                  { label: "Disciplina", value: turmaAtual?.disciplinaNome ?? "—" },
                  { label: "Professor", value: turmaAtual?.professorNome ?? "—" },
                  { label: "Ano", value: turmaAtual?.ano ?? "—" },
                  { label: "Semestre", value: turmaAtual ? `${turmaAtual.semestre}º` : "—" },
                  { label: "Sala", value: turmaAtual?.sala ?? "—" },
                  {
                    label: "Horário",
                    value: turmaAtual
                      ? `${turmaAtual.horarioInicio} - ${turmaAtual.horarioTermino}`
                      : "—",
                  },
                ].map(({ label, value }) => (
                  <div key={label} className="col-span-12 md:col-span-6">
                    <Label className="mb-1.5">{label}</Label>
                    <p className="text-sm">{value}</p>
                  </div>
                ))}
              </div>
            )}
            {activeTab === "dados" && !readOnly && (
              <div className="grid grid-cols-12 gap-x-4 gap-y-5">
                <div className="col-span-12 md:col-span-6">
                  <CampoLabel htmlFor="disciplinaId">Disciplina</CampoLabel>
                  <Controller
                    control={control}
                    name="disciplinaId"
                    render={({ field }) => (
                      <EntityCombobox
                        id="disciplinaId"
                        invalid={Boolean(errors.disciplinaId)}
                        value={field.value}
                        onChange={field.onChange}
                        options={disciplinas.map((disciplina) => ({
                          value: String(disciplina.id),
                          label: disciplina.nome,
                        }))}
                        placeholder="Buscar disciplina..."
                        emptyMessage="Nenhuma disciplina encontrada."
                      />
                    )}
                  />
                  <ErroCampo id="disciplinaId" mensagem={errors.disciplinaId?.message} />
                </div>

                <div className="col-span-12 md:col-span-6">
                  <CampoLabel htmlFor="professorId">Professor</CampoLabel>
                  <Controller
                    control={control}
                    name="professorId"
                    render={({ field }) => (
                      <EntityCombobox
                        id="professorId"
                        invalid={Boolean(errors.professorId)}
                        value={field.value}
                        onChange={field.onChange}
                        options={professores.map((professor) => ({
                          value: String(professor.id),
                          label: professor.nome,
                        }))}
                        placeholder="Buscar professor..."
                        emptyMessage="Nenhum professor encontrado."
                      />
                    )}
                  />
                  <ErroCampo id="professorId" mensagem={errors.professorId?.message} />
                </div>

                <div className="col-span-6 md:col-span-3">
                  <CampoLabel htmlFor="ano">Ano</CampoLabel>
                  <Input id="ano" type="number" placeholder="2026" {...register("ano")} {...atributosDoCampo("ano", errors.ano)} />
                  <ErroCampo id="ano" mensagem={errors.ano?.message} />
                </div>

                <div className="col-span-6 md:col-span-3">
                  <CampoLabel htmlFor="semestre">Semestre</CampoLabel>
                  <Input id="semestre" type="number" placeholder="1" {...register("semestre")} {...atributosDoCampo("semestre", errors.semestre)} />
                  <ErroCampo id="semestre" mensagem={errors.semestre?.message} />
                </div>

                <div className="col-span-12 md:col-span-6">
                  <CampoLabel htmlFor="sala">Sala</CampoLabel>
                  <Input id="sala" placeholder="Sala 3" {...register("sala")} {...atributosDoCampo("sala", errors.sala)} />
                  <ErroCampo id="sala" mensagem={errors.sala?.message} />
                </div>

                <div className="col-span-6 md:col-span-3">
                  <CampoLabel htmlFor="horarioInicio">Horário de início</CampoLabel>
                  <Input id="horarioInicio" type="time" {...register("horarioInicio")} {...atributosDoCampo("horarioInicio", errors.horarioInicio)} />
                  <ErroCampo id="horarioInicio" mensagem={errors.horarioInicio?.message} />
                </div>

                <div className="col-span-6 md:col-span-3">
                  <CampoLabel htmlFor="horarioTermino">Horário de término</CampoLabel>
                  <Input id="horarioTermino" type="time" {...register("horarioTermino")} {...atributosDoCampo("horarioTermino", errors.horarioTermino)} />
                  <ErroCampo id="horarioTermino" mensagem={errors.horarioTermino?.message} />
                </div>
              </div>
            )}
            {activeTab === "alunos" && mode === "edit" && turmaId && (
              <AlunosDaTurma turmaId={turmaId} />
            )}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {!readOnly && (
            <>
              <LegendaObrigatorios />
              <ResumoPendencias abas={availableTabs} />
            </>
          )}
          {!readOnly && saveError && (
            <p className="text-sm text-destructive" role="alert">
              {saveError}
            </p>
          )}
          <Button type="button" variant="outline" onClick={() => router.push("/dashboard/turma")}>
            {readOnly ? "Voltar" : "Cancelar"}
          </Button>
          {!readOnly && (
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
              Salvar
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  )
}
