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
import * as alunoService from "@/services/alunoService"
import * as telefoneService from "@/services/telefoneService"
import type { AlunoDTO, AlunoPayload } from "@/types/aluno"
import type { Telefone, TelefonePayload } from "@/types/telefone"

import DadosPessoais from "./aluno-page"
import Endereco from "./endereco-page"
import Contato from "./contato-page"
import HistoricoEscolarPage from "./historico-page"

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
  })
  .superRefine(({ idade, nomeMae, nomePai }, ctx) => {
    if (Number(idade) >= 18) return

    if (!nomeMae?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["nomeMae"],
        message: "Nome da Mãe é obrigatório para menores de idade",
      })
    }
    if (!nomePai?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["nomePai"],
        message: "Nome do Pai é obrigatório para menores de idade",
      })
    }
  })

export type AlunoFormValues = z.infer<typeof alunoFormSchema>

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
    // AlunoDTO (GET) não retorna endereço — só aparece no corpo de criar/atualizar.
    // O usuário precisa preencher novamente para atualizar (ver aviso na aba Endereço).
    cep: "",
    rua: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    email: aluno.email ?? "",
    telefones: aluno.telefones.map((telefone) => ({
      id: telefone.id,
      numero: telefone.numero,
      tipo: telefone.tipo,
    })),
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
  }
}

async function reconcileTelefones(
  pessoaId: number,
  original: Telefone[],
  current: AlunoFormValues["telefones"]
) {
  const currentIds = new Set(current.filter((t) => t.id !== undefined).map((t) => t.id))

  await Promise.all(
    original.filter((t) => !currentIds.has(t.id)).map((t) => telefoneService.excluir(t.id))
  )

  await Promise.all(
    current.map((telefone) => {
      const payload: TelefonePayload = {
        numero: telefone.numero,
        tipo: telefone.tipo,
        pessoa: { id: pessoaId },
      }
      return telefone.id
        ? telefoneService.atualizar(telefone.id, payload)
        : telefoneService.criar(payload)
    })
  )
}

const tabs = [
  { id: "dados", label: "Dados Pessoais" },
  { id: "endereco", label: "Endereço" },
  { id: "contato", label: "Contato" },
  { id: "historico", label: "Histórico Escolar" },
] as const

type TabId = (typeof tabs)[number]["id"]

interface AlunoFormProps {
  mode: "create" | "edit"
  alunoId?: number
}

export default function AlunoForm({ mode, alunoId }: AlunoFormProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabId>("dados")
  const [loadStatus, setLoadStatus] = useState<"loading" | "error" | "ready">(
    mode === "edit" ? "loading" : "ready"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [originalTelefones, setOriginalTelefones] = useState<Telefone[]>([])

  const form = useForm<AlunoFormValues>({
    resolver: zodResolver(alunoFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (mode !== "edit" || !alunoId) return
    let cancelled = false

    alunoService
      .buscarPorId(alunoId)
      .then((aluno) => {
        if (cancelled) return
        form.reset(mapAlunoToForm(aluno))
        setOriginalTelefones(aluno.telefones)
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
  }, [mode, alunoId, form])

  const availableTabs = mode === "create" ? tabs.filter((tab) => tab.id !== "historico") : tabs

  const onSubmit = async (values: AlunoFormValues) => {
    setSaveError(null)
    const payload = buildPayload(values)

    try {
      if (mode === "create") {
        const created = await alunoService.criar(payload)
        await reconcileTelefones(created.id, [], values.telefones)
      } else if (alunoId) {
        await alunoService.atualizar(alunoId, payload)
        await reconcileTelefones(alunoId, originalTelefones, values.telefones)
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
                {tab.label}
              </button>
            ))}
          </div>
          <CardContent className="py-6">
            {activeTab === "dados" && <DadosPessoais />}
            {activeTab === "endereco" && <Endereco mode={mode} />}
            {activeTab === "contato" && <Contato />}
            {activeTab === "historico" && mode === "edit" && <HistoricoEscolarPage />}
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          {saveError && (
            <p className="text-sm text-destructive" role="alert">
              {saveError}
            </p>
          )}
          <Button type="button" variant="outline" onClick={() => router.push("/dashboard/aluno")}>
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
