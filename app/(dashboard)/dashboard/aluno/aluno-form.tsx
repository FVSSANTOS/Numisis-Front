'use client'

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { FormProvider, useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"

import { AbasFormulario, contarErros, ResumoPendencias } from "@/components/form/abas"
import { LegendaObrigatorios } from "@/components/form/campos"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ApiError } from "@/lib/http"
import { formatoCpf, formatoTelefone, mascaraCpf, mascaraTelefone } from "@/lib/mascaras"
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

export const ehMenorDeIdade = (idade: string) => idade.trim() !== "" && Number(idade) < 18

const criarAlunoSchema = (temUsuario: boolean) =>
  z
  .object({
    nome: z.string().trim().min(1, { message: "Nome é obrigatório" }),
    cpf: z
      .string()
      .min(1, { message: "CPF é obrigatório" })
      .regex(formatoCpf, { message: "CPF incompleto" }),
    idade: z.string().trim().min(1, { message: "Idade é obrigatória" }),
    dataNascimento: z.string().trim().min(1, { message: "Data de nascimento é obrigatória" }),
    nomeMae: z.string(),
    nomePai: z.string(),
    condicaoEspecial: z.string().trim().min(1, { message: "Condição especial é obrigatória" }),
    alergia: z.string().trim().min(1, { message: "Alergia é obrigatória" }),

    cep: z.string().trim().min(1, { message: "CEP é obrigatório" }),
    rua: z.string().trim().min(1, { message: "Rua é obrigatória" }),
    numero: z.string().trim().min(1, { message: "Número é obrigatório" }),
    complemento: z.string().trim().min(1, { message: "Complemento é obrigatório" }),
    bairro: z.string().trim().min(1, { message: "Bairro é obrigatório" }),
    cidade: z.string().trim().min(1, { message: "Cidade é obrigatória" }),

    email: z
      .string()
      .trim()
      .min(1, { message: "E-mail é obrigatório" })
      .email({ message: "E-mail inválido" }),
    telefones: z
      .array(
      z.object({
        id: z.number().optional(),
        numero: z
          .string()
          .min(1, { message: "Número é obrigatório" })
          .regex(formatoTelefone, { message: "Informe o DDD e o número completo" }),
        tipo: z.string().trim().min(1, { message: "Tipo é obrigatório" }),
      })
      )
      .min(1, { message: "Adicione ao menos um telefone" }),

    usuarioLogin: z.string().trim().min(1, { message: "Login é obrigatório" }),
    usuarioSenha: z.string(),
    usuarioConfirmarSenha: z.string(),
  })
  .superRefine(
    ({ idade, nomeMae, nomePai, usuarioSenha, usuarioConfirmarSenha }, ctx) => {
      if (ehMenorDeIdade(idade)) {
        if (!nomeMae.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["nomeMae"],
            message: "Nome da Mãe é obrigatório para menores de idade",
          })
        }
        if (!nomePai.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["nomePai"],
            message: "Nome do Pai é obrigatório para menores de idade",
          })
        }
      }

      // Com usuário já cadastrado, senha em branco mantém a atual.
      if (!temUsuario || usuarioSenha || usuarioConfirmarSenha) {
        if (usuarioSenha.length < 6) {
          ctx.addIssue({
            code: "custom",
            path: ["usuarioSenha"],
            message: usuarioSenha
              ? "Senha deve ter ao menos 6 caracteres"
              : "Senha é obrigatória",
          })
        }
        if (!usuarioConfirmarSenha) {
          ctx.addIssue({ code: "custom", path: ["usuarioConfirmarSenha"], message: "Confirme a senha" })
        } else if (usuarioSenha !== usuarioConfirmarSenha) {
          ctx.addIssue({ code: "custom", path: ["usuarioConfirmarSenha"], message: "As senhas não coincidem" })
        }
      }
    }
  )

export type AlunoFormValues = z.infer<ReturnType<typeof criarAlunoSchema>>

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
    cpf: mascaraCpf(aluno.cpf ?? ""),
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
      numero: mascaraTelefone(telefone.numero ?? ""),
      tipo: telefone.tipo,
    })),
    usuarioLogin: aluno.usuarioLogin ?? "",
    usuarioSenha: "",
    usuarioConfirmarSenha: "",
  }
}

function buildPayload(values: AlunoFormValues): AlunoPayload {
  return {
    nome: values.nome,
    cpf: values.cpf,
    idade: Number(values.idade),
    dataNascimento: values.dataNascimento,
    email: values.email,
    endereco: {
      cep: values.cep,
      rua: values.rua,
      numero: values.numero,
      bairro: values.bairro,
      cidade: values.cidade,
      complemento: values.complemento,
    },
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

  const resolver = useMemo(
    () => zodResolver(criarAlunoSchema(Boolean(existingUsuarioLogin))),
    [existingUsuarioLogin]
  )
  const form = useForm<AlunoFormValues>({
    resolver,
    // Na edição os erros aparecem ao abrir, então precisam sumir já ao digitar.
    mode: mode === "edit" ? "onChange" : "onSubmit",
    defaultValues: emptyValues,
    disabled: readOnly,
  })
  const {
    formState: { errors },
  } = form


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
        setExistingUsuarioId(aluno.usuarioID || null)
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

  const availableTabs = tabs
    .filter((tab) => tab.id !== "historico" || mode === "edit")
    .map((tab) => ({
      ...tab,
      pendencias: readOnly
        ? 0
        : tabFields[tab.id].reduce((total, campo) => total + contarErros(errors[campo]), 0),
    }))

  // Cadastro antigo incompleto: aponta o que falta assim que a tela abre.
  useEffect(() => {
    if (mode === "edit" && loadStatus === "ready" && !readOnly) form.trigger()
  }, [mode, loadStatus, readOnly, form])

  const irParaPrimeiraPendencia = (invalidos: object) => {
    const aba = availableTabs.find((tab) => tabFields[tab.id].some((campo) => campo in invalidos))
    if (aba) setActiveTab(aba.id)
  }

  const onSubmit = async (values: AlunoFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      // O usuário vai sempre que existir: se o corpo o omitir, o backend criptografa
      // de novo a senha já gravada e o login para de funcionar. Com o id e sem senha,
      // a senha atual é mantida. O id também evita que o Hibernate crie um usuário novo.
      payload.usuario = {
        id: existingUsuarioId ?? undefined,
        login: existingUsuarioLogin ?? values.usuarioLogin,
        senha: values.usuarioSenha || undefined,
        role: ALUNO_ROLE,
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
      <form noValidate
        onSubmit={form.handleSubmit(onSubmit, irParaPrimeiraPendencia)} className="flex flex-col gap-4">
        <Card className="gap-0 overflow-hidden py-0">
          <AbasFormulario abas={availableTabs} ativa={activeTab} onChange={setActiveTab} />
          <CardContent className="py-6">
            {activeTab === "dados" && <DadosPessoais readOnly={readOnly} />}
            {activeTab === "endereco" && <Endereco readOnly={readOnly} />}
            {activeTab === "contato" && <Contato readOnly={readOnly} />}
            {activeTab === "usuario" && <Usuario existingLogin={existingUsuarioLogin} readOnly={readOnly} />}
            {activeTab === "historico" && mode === "edit" && resolvedAlunoId && (
              <HistoricoEscolarPage alunoId={resolvedAlunoId} readOnly={readOnly} />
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
