'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { FormProvider, useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { ApiError } from "@/lib/http"
import { getSessionUser } from "@/lib/session"
import * as crud from "@/services/crud"
import type { ProfessorCompleto, ProfessorDTO, ProfessorPayload } from "@/types/professor"
import type { Turma } from "@/types/turma"
import type { Role } from "@/types/usuario"

import DadosPessoais from "./professor-page"
import Endereco from "./endereco-page"
import Contato from "./contato-page"
import DadosBancarios from "./dados-bancarios-page"
import Usuario from "./usuario-page"
import TurmasPage from "./turmas-page"

const PROFESSOR_ROLE: Role = "PROFESSOR"

export const professorFormSchema = z
  .object({
    nome: z.string().min(1, { message: "Nome é obrigatório" }),
    cpf: z.string().min(1, { message: "CPF é obrigatório" }),
    idade: z.string().min(1, { message: "Idade é obrigatório" }),
    dataNascimento: z.string().optional(),
    cargaHoraria: z.string().optional(),

    cep: z.string().optional(),
    rua: z.string().optional(),
    numero: z.string().optional(),
    complemento: z.string().optional(),
    bairro: z.string().optional(),
    cidade: z.string().optional(),

    email: z
      .string()
      .min(1, { message: "E-mail é obrigatório" })
      .email({ message: "E-mail inválido" }),
    telefones: z.array(
      z.object({
        id: z.number().optional(),
        numero: z.string().min(1, { message: "Número é obrigatório" }),
        tipo: z.string().min(1, { message: "Tipo é obrigatório" }),
      })
    ),

    banco: z.string().optional(),
    agencia: z.string().optional(),
    conta: z.string().optional(),
    pix: z.string().optional(),

    usuarioLogin: z.string().optional(),
    usuarioSenha: z.string().optional(),
    usuarioConfirmarSenha: z.string().optional(),
  })
  .superRefine(({ usuarioLogin, usuarioSenha, usuarioConfirmarSenha }, ctx) => {
    const querCriarUsuario = usuarioSenha || usuarioConfirmarSenha
    if (!querCriarUsuario) return

    if (!usuarioLogin?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["usuarioLogin"],
        message: "Login é obrigatório para criar o acesso",
      })
    }
    if (!usuarioSenha || usuarioSenha.length < 6) {
      ctx.addIssue({
        code: "custom",
        path: ["usuarioSenha"],
        message: "Senha deve ter ao menos 6 caracteres",
      })
    }
    if (usuarioSenha !== usuarioConfirmarSenha) {
      ctx.addIssue({
        code: "custom",
        path: ["usuarioConfirmarSenha"],
        message: "As senhas não coincidem",
      })
    }
  })

export type ProfessorFormValues = z.infer<typeof professorFormSchema>

const ENTIDADE = "professores"

const emptyValues: ProfessorFormValues = {
  nome: "",
  cpf: "",
  idade: "",
  dataNascimento: "",
  cargaHoraria: "",
  cep: "",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  email: "",
  telefones: [],
  banco: "",
  agencia: "",
  conta: "",
  pix: "",
  usuarioLogin: "",
  usuarioSenha: "",
  usuarioConfirmarSenha: "",
}

function mapProfessorToForm(professor: ProfessorDTO): ProfessorFormValues {
  return {
    nome: professor.nome ?? "",
    cpf: professor.cpf ?? "",
    idade: professor.idade !== null && professor.idade !== undefined ? String(professor.idade) : "",
    dataNascimento: professor.dataNascimento ?? "",
    cargaHoraria: professor.cargaHoraria ?? "",
    cep: professor.endereco?.cep ?? "",
    rua: professor.endereco?.rua ?? "",
    numero: professor.endereco?.numero ?? "",
    complemento: professor.endereco?.complemento ?? "",
    bairro: professor.endereco?.bairro ?? "",
    cidade: professor.endereco?.cidade ?? "",
    email: professor.email ?? "",
    telefones: professor.telefones.map((telefone) => ({
      id: telefone.id,
      numero: telefone.numero,
      tipo: telefone.tipo,
    })),
    banco: professor.dadosBancarios?.banco ?? "",
    agencia: professor.dadosBancarios?.agencia ?? "",
    conta: professor.dadosBancarios?.conta ?? "",
    pix: professor.dadosBancarios?.pix ?? "",
    usuarioLogin: professor.usuarioLogin ?? "",
  }
}

function buildPayload(values: ProfessorFormValues): ProfessorPayload {
  const hasEndereco =
    values.cep || values.rua || values.numero || values.bairro || values.cidade
  const hasDadosBancarios = values.banco || values.agencia || values.conta || values.pix

  return {
    nome: values.nome,
    cpf: values.cpf,
    idade: Number(values.idade),
    dataNascimento: values.dataNascimento || undefined,
    email: values.email,
    cargaHoraria: values.cargaHoraria || undefined,
    endereco: hasEndereco
      ? {
          cep: values.cep ?? "",
          rua: values.rua ?? "",
          numero: values.numero ?? "",
          bairro: values.bairro ?? "",
          cidade: values.cidade ?? "",
          complemento: values.complemento,
        }
      : undefined,
    dadosBancarios: hasDadosBancarios
      ? {
          banco: values.banco ?? "",
          agencia: values.agencia ?? "",
          conta: values.conta ?? "",
          pix: values.pix ?? "",
        }
      : undefined,
    telefones: values.telefones,
  }
}

const tabs = [
  { id: "dados", label: "Dados Pessoais" },
  { id: "endereco", label: "Endereço" },
  { id: "contato", label: "Contato" },
  { id: "bancarios", label: "Dados Bancários" },
  { id: "usuario", label: "Usuário" },
  { id: "turmas", label: "Turmas" },
] as const

type TabId = (typeof tabs)[number]["id"]

const tabFields: Record<TabId, (keyof ProfessorFormValues)[]> = {
  dados: ["nome", "cpf", "idade", "dataNascimento", "cargaHoraria"],
  endereco: ["cep", "rua", "numero", "complemento", "bairro", "cidade"],
  contato: ["email", "telefones"],
  bancarios: ["banco", "agencia", "conta", "pix"],
  usuario: ["usuarioLogin", "usuarioSenha", "usuarioConfirmarSenha"],
  turmas: [],
}

interface ProfessorFormProps {
  mode: "create" | "edit"
  professorId?: number
}

export default function ProfessorForm({ mode, professorId }: ProfessorFormProps) {
  const router = useRouter()
  const session = getSessionUser()
  // Um PROFESSOR só pode visualizar o próprio registro — nunca edita, nunca vê
  // o de outro professor (o backend nem deixa: GET /api/professores/{id} é
  // ADMIN only).
  const readOnly = session?.role === "PROFESSOR"

  const [activeTab, setActiveTab] = useState<TabId>("dados")
  const [loadStatus, setLoadStatus] = useState<"loading" | "error" | "ready">(
    mode === "edit" ? "loading" : "ready"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [existingUsuarioLogin, setExistingUsuarioLogin] = useState<string | null>(null)
  const [existingUsuarioId, setExistingUsuarioId] = useState<number | null>(null)
  const [turmas, setTurmas] = useState<Turma[]>([])

  const form = useForm<ProfessorFormValues>({
    resolver: zodResolver(professorFormSchema),
    defaultValues: emptyValues,
    disabled: readOnly,
  })
  const {
    formState: { errors },
  } = form

  const tabHasError = (tabId: TabId) => tabFields[tabId].some((field) => Boolean(errors[field]))

  const availableTabs = tabs.filter((tab) => tab.id !== "turmas" || mode === "edit")

  useEffect(() => {
    // PROFESSOR não cria professor (backend restringe criar/editar a ADMIN) —
    // não deixa nem entrar no formulário de criação mesmo digitando a URL direto.
    if (readOnly && mode === "create") {
      router.replace("/dashboard/professor")
    }
  }, [readOnly, mode, router])

  useEffect(() => {
    if (mode !== "edit") return
    if (!readOnly && !professorId) return
    let cancelled = false

    const request = readOnly
      ? crud.buscarLogado<ProfessorDTO>(ENTIDADE)
      : crud.buscarPorId<ProfessorDTO>(ENTIDADE, professorId!)

    request
      .then((professor) => {
        if (cancelled) return
        form.reset(mapProfessorToForm(professor))
        setExistingUsuarioLogin(professor.usuarioLogin)
        setExistingUsuarioId(professor.usuarioID)
        setTurmas(professor.turmas ?? [])
        setLoadStatus("ready")
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(error instanceof ApiError ? error.message : "Erro ao carregar professor")
        setLoadStatus("error")
      })

    return () => {
      cancelled = true
    }
  }, [mode, professorId, readOnly, form])

  const onSubmit = async (values: ProfessorFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      // Só mexe no usuário se uma senha nova foi digitada — o backend criptografa a
      // senha embutida no próprio salvamento do Professor (agora em cascata, igual
      // Aluno). Ao atualizar um usuário que já existe, manda o id de volta — sem
      // ele o Hibernate acha que é um Usuario novo e tenta inserir, colidindo com o
      // login (unique).
      if (values.usuarioSenha) {
        payload.usuario = {
          id: existingUsuarioId ?? undefined,
          login: values.usuarioLogin ?? "",
          senha: values.usuarioSenha,
          role: PROFESSOR_ROLE,
        }
      }

      if (mode === "create") {
        await crud.criar<ProfessorCompleto>(ENTIDADE, payload)
      } else if (professorId) {
        await crud.atualizar<ProfessorCompleto>(ENTIDADE, professorId, {
          ...payload,
          id: professorId,
        })
      }
      router.push("/dashboard/professor")
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Erro ao salvar professor")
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
        <Button variant="outline" onClick={() => router.push("/dashboard/professor")}>
          Voltar para a lista
        </Button>
      </div>
    )
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Card className="gap-0 overflow-hidden py-0">
          <div className="flex border-b">
            {availableTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "cursor-pointer border-b-2 px-6 py-3 text-sm font-medium transition-colors justify-between flex-1 ",
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  {tab.label}
                  {tabHasError(tab.id) && (
                    <span
                      className="size-1.5 rounded-full bg-destructive"
                      aria-label="Esta aba tem campos com erro"
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <CardContent className="py-6">
            {activeTab === "dados" && <DadosPessoais />}
            {activeTab === "endereco" && <Endereco />}
            {activeTab === "contato" && <Contato readOnly={readOnly} />}
            {activeTab === "bancarios" && <DadosBancarios />}
            {activeTab === "usuario" && <Usuario existingLogin={existingUsuarioLogin} />}
            {activeTab === "turmas" && mode === "edit" && <TurmasPage turmas={turmas} />}
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          {!readOnly && Object.keys(errors).length > 0 && (
            <p className="text-sm text-destructive" role="alert">
              Existem campos obrigatórios ou inválidos — verifique as abas marcadas.
            </p>
          )}
          {!readOnly && saveError && (
            <p className="text-sm text-destructive" role="alert">
              {saveError}
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/professor")}
          >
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
