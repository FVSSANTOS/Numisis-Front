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

const criarProfessorSchema = (temUsuario: boolean) =>
  z
  .object({
    nome: z.string().trim().min(1, { message: "Nome é obrigatório" }),
    cpf: z
      .string()
      .min(1, { message: "CPF é obrigatório" })
      .regex(formatoCpf, { message: "CPF incompleto" }),
    idade: z.string().trim().min(1, { message: "Idade é obrigatória" }),
    dataNascimento: z.string().trim().min(1, { message: "Data de nascimento é obrigatória" }),
    cargaHoraria: z.string().trim().min(1, { message: "Carga horária é obrigatória" }),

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

    banco: z.string().trim().min(1, { message: "Banco é obrigatório" }),
    agencia: z.string().trim().min(1, { message: "Agência é obrigatória" }),
    conta: z.string().trim().min(1, { message: "Conta é obrigatória" }),
    pix: z.string().trim().min(1, { message: "Chave Pix é obrigatória" }),

    usuarioLogin: z.string().trim().min(1, { message: "Login é obrigatório" }),
    usuarioSenha: z.string(),
    usuarioConfirmarSenha: z.string(),
  })
  .superRefine(({ usuarioSenha, usuarioConfirmarSenha }, ctx) => {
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
  })

export type ProfessorFormValues = z.infer<ReturnType<typeof criarProfessorSchema>>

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
    cpf: mascaraCpf(professor.cpf ?? ""),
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
      numero: mascaraTelefone(telefone.numero ?? ""),
      tipo: telefone.tipo,
    })),
    banco: professor.dadosBancarios?.banco ?? "",
    agencia: professor.dadosBancarios?.agencia ?? "",
    conta: professor.dadosBancarios?.conta ?? "",
    pix: professor.dadosBancarios?.pix ?? "",
    usuarioLogin: professor.usuarioLogin ?? "",
    usuarioSenha: "",
    usuarioConfirmarSenha: "",
  }
}

function buildPayload(values: ProfessorFormValues): ProfessorPayload {
  return {
    nome: values.nome,
    cpf: values.cpf,
    idade: Number(values.idade),
    dataNascimento: values.dataNascimento,
    email: values.email,
    cargaHoraria: values.cargaHoraria,
    endereco: {
      cep: values.cep,
      rua: values.rua,
      numero: values.numero,
      bairro: values.bairro,
      cidade: values.cidade,
      complemento: values.complemento,
    },
    dadosBancarios: {
      banco: values.banco,
      agencia: values.agencia,
      conta: values.conta,
      pix: values.pix,
    },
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

  const resolver = useMemo(
    () => zodResolver(criarProfessorSchema(Boolean(existingUsuarioLogin))),
    [existingUsuarioLogin]
  )
  const form = useForm<ProfessorFormValues>({
    resolver,
    // Na edição os erros aparecem ao abrir, então precisam sumir já ao digitar.
    mode: mode === "edit" ? "onChange" : "onSubmit",
    defaultValues: emptyValues,
    disabled: readOnly,
  })
  const {
    formState: { errors },
  } = form


  const availableTabs = tabs
    .filter((tab) => tab.id !== "turmas" || mode === "edit")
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
        setExistingUsuarioId(professor.usuarioID || null)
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
      // O usuário vai sempre que existir: se o corpo o omitir, o backend criptografa
      // de novo a senha já gravada e o login para de funcionar. Com o id e sem senha,
      // a senha atual é mantida. O id também evita que o Hibernate crie um usuário novo.
      payload.usuario = {
        id: existingUsuarioId ?? undefined,
        login: existingUsuarioLogin ?? values.usuarioLogin,
        senha: values.usuarioSenha || undefined,
        role: PROFESSOR_ROLE,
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
      <form noValidate
        onSubmit={form.handleSubmit(onSubmit, irParaPrimeiraPendencia)} className="flex flex-col gap-4">
        <Card className="gap-0 overflow-hidden py-0">
          <AbasFormulario abas={availableTabs} ativa={activeTab} onChange={setActiveTab} />
          <CardContent className="py-6">
            {activeTab === "dados" && <DadosPessoais readOnly={readOnly} />}
            {activeTab === "endereco" && <Endereco readOnly={readOnly} />}
            {activeTab === "contato" && <Contato readOnly={readOnly} />}
            {activeTab === "bancarios" && <DadosBancarios readOnly={readOnly} />}
            {activeTab === "usuario" && <Usuario existingLogin={existingUsuarioLogin} readOnly={readOnly} />}
            {activeTab === "turmas" && mode === "edit" && <TurmasPage turmas={turmas} />}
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
