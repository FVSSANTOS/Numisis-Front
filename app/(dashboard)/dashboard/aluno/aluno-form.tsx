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
import type { AlunoCompleto, AlunoDTO, AlunoPayload } from "@/types/aluno"
import type { Role } from "@/types/usuario"

import DadosPessoais from "./aluno-page"
import Endereco from "./endereco-page"
import Contato from "./contato-page"
import Usuario from "./usuario-page"
import HistoricoEscolarPage from "./historico-page"

const ALUNO_ROLE: Role = "ALUNO"

export const alunoFormSchema = z
  .object({
    nome: z.string().min(1, { message: "Nome é obrigatório" }),
    cpf: z.string().min(1, { message: "CPF é obrigatório" }),
    idade: z.string().min(1, { message: "Idade é obrigatório" }),
    dataNascimento: z.string().optional(),
    nomeMae: z.string().optional(),
    nomePai: z.string().optional(),
    condicaoEspecial: z.string().min(1, { message: "Condição especial é obrigatória" }),
    alergia: z.string().min(1, { message: "Alergia é obrigatório" }),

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

    usuarioLogin: z.string().optional(),
    usuarioSenha: z.string().optional(),
    usuarioConfirmarSenha: z.string().optional(),
  })
  .superRefine(
    ({ idade, nomeMae, nomePai, usuarioLogin, usuarioSenha, usuarioConfirmarSenha }, ctx) => {
      if (Number(idade) < 18) {
        if (!nomeMae?.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["nomeMae"],
            message: "Nome da Mãe é obrigatório para menores de idade",
          })
        }
        if (!nomePai?.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["nomePai"],
            message: "Nome do Pai é obrigatório para menores de idade",
          })
        }
      }

      const querDefinirSenha = usuarioSenha || usuarioConfirmarSenha
      if (!querDefinirSenha) return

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
    }
  )

export type AlunoFormValues = z.infer<typeof alunoFormSchema>

const ENTIDADE = "alunos"

const emptyValues: AlunoFormValues = {
  nome: "",
  cpf: "",
  idade: "",
  dataNascimento: "",
  nomeMae: "",
  nomePai: "",
  condicaoEspecial: "",
  alergia: "",
  cep: "",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  email: "",
  telefones: [],
  usuarioLogin: "",
  usuarioSenha: "",
  usuarioConfirmarSenha: "",
}

function mapAlunoToForm(aluno: AlunoDTO): AlunoFormValues {
  return {
    nome: aluno.nome ?? "",
    cpf: aluno.cpf ?? "",
    idade: aluno.idade !== null && aluno.idade !== undefined ? String(aluno.idade) : "",
    dataNascimento: aluno.dataNascimento ?? "",
    nomeMae: aluno.nomeMae ?? "",
    nomePai: aluno.nomePai ?? "",
    condicaoEspecial: aluno.condicaoEspecial ?? "",
    alergia: aluno.alergia ?? "",
    cep: aluno.endereco?.cep ?? "",
    rua: aluno.endereco?.rua ?? "",
    numero: aluno.endereco?.numero ?? "",
    complemento: aluno.endereco?.complemento ?? "",
    bairro: aluno.endereco?.bairro ?? "",
    cidade: aluno.endereco?.cidade ?? "",
    email: aluno.email ?? "",
    telefones: aluno.telefones.map((telefone) => ({
      id: telefone.id,
      numero: telefone.numero,
      tipo: telefone.tipo,
    })),
    usuarioLogin: aluno.usuarioLogin ?? "",
  }
}

function buildPayload(values: AlunoFormValues): AlunoPayload {
  const hasEndereco =
    values.cep || values.rua || values.numero || values.bairro || values.cidade

  return {
    nome: values.nome,
    cpf: values.cpf,
    idade: Number(values.idade),
    dataNascimento: values.dataNascimento || undefined,
    email: values.email,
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
    nomeMae: values.nomeMae || undefined,
    nomePai: values.nomePai || undefined,
    condicaoEspecial: values.condicaoEspecial,
    alergia: values.alergia,
    telefones: values.telefones,
  }
}

const tabs = [
  { id: "dados", label: "Dados Pessoais" },
  { id: "endereco", label: "Endereço" },
  { id: "contato", label: "Contato" },
  { id: "usuario", label: "Usuário" },
  { id: "historico", label: "Histórico Escolar" },
] as const

type TabId = (typeof tabs)[number]["id"]

const tabFields: Record<TabId, (keyof AlunoFormValues)[]> = {
  dados: [
    "nome",
    "cpf",
    "idade",
    "dataNascimento",
    "nomeMae",
    "nomePai",
    "condicaoEspecial",
    "alergia",
  ],
  endereco: ["cep", "rua", "numero", "complemento", "bairro", "cidade"],
  contato: ["email", "telefones"],
  usuario: ["usuarioLogin", "usuarioSenha", "usuarioConfirmarSenha"],
  historico: [],
}

interface AlunoFormProps {
  mode: "create" | "edit"
  alunoId?: number
}

export default function AlunoForm({ mode, alunoId }: AlunoFormProps) {
  const router = useRouter()
  const session = getSessionUser()
  // Um ALUNO só pode visualizar o próprio registro — nunca edita, nunca vê o de
  // outro aluno (o backend nem deixa: GET /api/alunos/{id} é ADMIN/PROFESSOR only).
  const readOnly = session?.role === "ALUNO"

  const [activeTab, setActiveTab] = useState<TabId>("dados")
  const [loadStatus, setLoadStatus] = useState<"loading" | "error" | "ready">(
    mode === "edit" ? "loading" : "ready"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [existingUsuarioLogin, setExistingUsuarioLogin] = useState<string | null>(null)
  const [existingUsuarioId, setExistingUsuarioId] = useState<number | null>(null)
  const [resolvedAlunoId, setResolvedAlunoId] = useState<number | null>(alunoId ?? null)

  const form = useForm<AlunoFormValues>({
    resolver: zodResolver(alunoFormSchema),
    defaultValues: emptyValues,
    disabled: readOnly,
  })
  const {
    formState: { errors },
  } = form

  const tabHasError = (tabId: TabId) => tabFields[tabId].some((field) => Boolean(errors[field]))

  useEffect(() => {
    // ALUNO não cria aluno (backend restringe criar/editar a ADMIN) — não deixa
    // nem entrar no formulário de criação mesmo digitando a URL direto.
    if (readOnly && mode === "create") {
      router.replace("/dashboard/aluno")
    }
  }, [readOnly, mode, router])

  useEffect(() => {
    if (mode !== "edit") return
    if (!readOnly && !alunoId) return
    let cancelled = false

    const request = readOnly
      ? crud.buscarLogado<AlunoDTO>(ENTIDADE)
      : crud.buscarPorId<AlunoDTO>(ENTIDADE, alunoId!)

    request
      .then((aluno) => {
        if (cancelled) return
        form.reset(mapAlunoToForm(aluno))
        setExistingUsuarioLogin(aluno.usuarioLogin)
        setExistingUsuarioId(aluno.usuarioID)
        setResolvedAlunoId(aluno.id)
        setLoadStatus("ready")
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(error instanceof ApiError ? error.message : "Erro ao carregar aluno")
        setLoadStatus("error")
      })

    return () => {
      cancelled = true
    }
  }, [mode, alunoId, readOnly, form])

  const availableTabs = tabs.filter((tab) => tab.id !== "historico" || mode === "edit")

  const onSubmit = async (values: AlunoFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      // Só mexe no usuário se uma senha nova foi digitada — o backend criptografa a
      // senha embutida no próprio salvamento do Aluno, então não precisa mais do
      // passo separado por /api/usuarios. Ao atualizar um usuário que já existe,
      // manda o id de volta — sem ele o Hibernate acha que é um Usuario novo e
      // tenta inserir, colidindo com o login (unique).
      if (values.usuarioSenha) {
        payload.usuario = {
          id: existingUsuarioId ?? undefined,
          login: values.usuarioLogin ?? "",
          senha: values.usuarioSenha,
          role: ALUNO_ROLE,
        }
      }

      if (mode === "create") {
        await crud.criar<AlunoCompleto>(ENTIDADE, payload)
      } else if (alunoId) {
        await crud.atualizar<AlunoCompleto>(ENTIDADE, alunoId, { ...payload, id: alunoId })
      }
      router.push("/dashboard/aluno")
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Erro ao salvar aluno")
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
        <Button variant="outline" onClick={() => router.push("/dashboard/aluno")}>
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
            {activeTab === "usuario" && <Usuario existingLogin={existingUsuarioLogin} />}
            {activeTab === "historico" && mode === "edit" && resolvedAlunoId && (
              <HistoricoEscolarPage alunoId={resolvedAlunoId} readOnly={readOnly} />
            )}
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
          <Button type="button" variant="outline" onClick={() => router.push("/dashboard/aluno")}>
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
