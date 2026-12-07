'use client'

import { useMemo, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Check, Loader2 } from "lucide-react"

import { FrequenciaDialog, presencaLabels } from "@/components/frequencia-dialog"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { formatarData, hojeISO } from "@/lib/datas"
import type { StatusHistorico } from "@/types/historico"

import { ChamadaToolbar } from "./chamada-toolbar"
import { type AlunoDaTurma, useAlunosDaTurma } from "./use-alunos-turma"
import { type Marcacao, type SituacaoNaChamada, useChamada } from "./use-chamada"

const CAMPOS_NOTA = [
  { campo: "nota1", label: "Nota 1" },
  { campo: "nota2", label: "Nota 2" },
] as const

const situacaoLabels: Record<StatusHistorico, string> = {
  EM_ANDAMENTO: "Em andamento",
  APROVADO: "Aprovado",
  REPROVADO: "Reprovado",
}

const marcacaoLabels: Record<SituacaoNaChamada, string> = {
  ...presencaLabels,
  FORA: "Não constava",
}

type LinhaAluno = AlunoDaTurma & { marcacao: Marcacao }

export default function AlunosDaTurma({ turmaId }: { turmaId: number }) {
  const [data, setData] = useState(hojeISO)
  const { alunos, status, errorMessage, reload, atualizar, atualizarFaltas, salvar } =
    useAlunosDaTurma(turmaId)
  const chamada = useChamada(turmaId, data)
  const { marcacaoDe, marcar, pronta, salvando } = chamada

  const linhas = useMemo<LinhaAluno[]>(
    () => alunos.map((aluno) => ({ ...aluno, marcacao: marcacaoDe(aluno.id) })),
    [alunos, marcacaoDe]
  )

  const trocarData = (novaData: string) => {
    chamada.descartar()
    setData(novaData)
  }

  const confirmarChamada = async () => {
    const salvou = await chamada.confirmar(alunos.map((aluno) => aluno.id))
    // Se só a atualização dos totais falhar, a chamada já está salva.
    if (salvou) await atualizarFaltas().catch(reload)
  }

  // As colunas não dependem das linhas: recriá-las a cada tecla tiraria o foco dos campos.
  const columns = useMemo<ColumnDef<LinhaAluno>[]>(
    () => [
      {
        id: "aluno",
        accessorKey: "alunoNome",
        header: "Aluno",
        meta: { label: "Aluno" },
        cell: ({ getValue }) => <span className="font-medium">{getValue<string>()}</span>,
      },
      {
        id: "presenca",
        header: `Presença em ${formatarData(data)}`,
        meta: { label: "Presença" },
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const { id, alunoNome, marcacao } = row.original
          return (
            <div className="flex flex-col gap-1.5">
              <Select
                items={marcacaoLabels}
                value={marcacao.status}
                disabled={!pronta || salvando}
                onValueChange={(value) =>
                  marcar(id, { ...marcacao, status: value as SituacaoNaChamada })
                }
              >
                <SelectTrigger
                  className="w-44"
                  aria-label={`Presença de ${alunoNome} em ${formatarData(data)}`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(presencaLabels) as SituacaoNaChamada[])
                    .concat(marcacao.status === "FORA" ? ["FORA"] : [])
                    .map((valor) => (
                      <SelectItem key={valor} value={valor}>
                        {marcacaoLabels[valor]}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {(marcacao.status === "FALTA" || marcacao.status === "FALTA_JUSTIFICADA") && (
                <Input
                  className="w-44"
                  maxLength={255}
                  placeholder="Observação (opcional)"
                  aria-label={`Observação sobre a falta de ${alunoNome}`}
                  disabled={salvando}
                  value={marcacao.observacao}
                  onChange={(event) =>
                    marcar(id, { ...marcacao, observacao: event.target.value })
                  }
                />
              )}
            </div>
          )
        },
      },
      {
        id: "faltas",
        header: "Total de faltas",
        meta: { label: "Total de faltas" },
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <FrequenciaDialog
            historicoId={row.original.id}
            faltas={row.original.faltas}
            titulo={row.original.alunoNome}
          />
        ),
      },
      ...CAMPOS_NOTA.map(
        ({ campo, label }): ColumnDef<LinhaAluno> => ({
          id: campo,
          header: label,
          meta: { label },
          enableGlobalFilter: false,
          cell: ({ row }) => {
            const linha = row.original
            return (
              <Input
                type="number"
                step="0.1"
                className="w-20"
                aria-label={`${label} de ${linha.alunoNome}`}
                value={linha[campo]}
                onChange={(event) => atualizar(linha.id, { [campo]: event.target.value })}
              />
            )
          },
        })
      ),
      {
        id: "situacao",
        header: "Situação",
        meta: { label: "Situação" },
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const linha = row.original
          return (
            <Select
              items={situacaoLabels}
              value={linha.situacao}
              onValueChange={(value) =>
                atualizar(linha.id, { situacao: value as StatusHistorico })
              }
            >
              <SelectTrigger className="w-40" aria-label={`Situação de ${linha.alunoNome}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(situacaoLabels) as StatusHistorico[]).map((valor) => (
                  <SelectItem key={valor} value={valor}>
                    {situacaoLabels[valor]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        },
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const linha = row.original
          return (
            <div className="flex items-center justify-end gap-2">
              {linha.error && (
                <span className="text-xs text-destructive" role="alert">
                  {linha.error}
                </span>
              )}
              <Button
                type="button"
                size="sm"
                variant={linha.savedRecently ? "outline" : "default"}
                disabled={linha.saving}
                onClick={() => salvar(linha)}
              >
                {linha.saving && <Loader2 className="animate-spin" />}
                {!linha.saving && linha.savedRecently && <Check />}
                Salvar notas
              </Button>
            </div>
          )
        },
      },
    ],
    [data, pronta, salvando, marcar, atualizar, salvar]
  )

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-sm text-destructive">{errorMessage}</p>
        <Button type="button" variant="outline" onClick={reload}>
          Tentar novamente
        </Button>
      </div>
    )
  }

  return (
    // Esta aba fica dentro do formulário da turma: Enter num campo não pode enviá-lo.
    <div
      className="flex flex-col gap-4"
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
          event.preventDefault()
        }
      }}
    >
      <ChamadaToolbar
        data={data}
        onDataChange={trocarData}
        carregando={chamada.carregando}
        pronta={pronta}
        realizada={chamada.realizada}
        alterada={chamada.alterada}
        salvando={salvando}
        erro={chamada.erro}
        recentes={chamada.recentes}
        semAlunos={alunos.length === 0}
        onConfirmar={confirmarChamada}
      />
      <DataTable
        columns={columns}
        data={linhas}
        searchPlaceholder="Buscar aluno..."
        emptyMessage="Nenhum aluno matriculado nesta turma."
      />
    </div>
  )
}
