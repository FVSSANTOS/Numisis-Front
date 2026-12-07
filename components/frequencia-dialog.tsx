'use client'

import { useState } from "react"
import { Loader2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { formatarData } from "@/lib/datas"
import { ApiError } from "@/lib/http"
import { buscarFrequencia } from "@/services/chamada"
import type { Frequencia, StatusPresenca } from "@/types/chamada"

export const presencaLabels: Record<StatusPresenca, string> = {
  PRESENTE: "Presente",
  FALTA: "Falta",
  FALTA_JUSTIFICADA: "Falta justificada",
}

function ResumoFrequencia({ frequencia }: { frequencia: Frequencia }) {
  if (frequencia.totalAulas === 0) {
    return <p className="text-sm text-muted-foreground">Nenhuma chamada registrada.</p>
  }

  const presencas = frequencia.totalAulas - frequencia.faltas
  const percentual = Math.round((presencas / frequencia.totalAulas) * 100)

  return (
    <>
      <p className="text-sm">
        {presencas} de {frequencia.totalAulas} aulas ({percentual}% de presença) ·{" "}
        {frequencia.faltas} falta(s), {frequencia.faltasJustificadas} justificada(s)
      </p>
      <ul className="flex max-h-64 flex-col divide-y overflow-y-auto">
        {frequencia.presencas.map((registro) => (
          <li key={registro.data} className="flex flex-col gap-0.5 py-2 text-sm">
            <span className="flex justify-between gap-4">
              <span className="tabular-nums">{formatarData(registro.data)}</span>
              <span
                className={
                  registro.status === "PRESENTE" ? "text-muted-foreground" : "font-medium"
                }
              >
                {presencaLabels[registro.status]}
              </span>
            </span>
            {registro.observacao && (
              <span className="text-xs text-muted-foreground">{registro.observacao}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

/** Total de faltas que, ao ser clicado, mostra as datas de chamada do aluno. */
export function FrequenciaDialog({
  historicoId,
  faltas,
  titulo,
}: {
  historicoId: number
  faltas: number
  titulo: string
}) {
  const [frequencia, setFrequencia] = useState<Frequencia | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const handleOpenChange = (open: boolean) => {
    if (!open) return
    setFrequencia(null)
    setErro(null)
    buscarFrequencia(historicoId)
      .then(setFrequencia)
      .catch((error) =>
        setErro(error instanceof ApiError ? error.message : "Erro ao carregar frequência")
      )
  }

  return (
    <AlertDialog onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="link"
            size="sm"
            className="tabular-nums"
            aria-label={`${faltas} falta(s). Ver datas: ${titulo}`}
          />
        }
      >
        {faltas}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Frequência</AlertDialogTitle>
          <AlertDialogDescription>{titulo}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="mt-4 flex flex-col gap-3">
          {erro && (
            <p className="text-sm text-destructive" role="alert">
              {erro}
            </p>
          )}
          {!erro && !frequencia && (
            <Loader2 className="size-5 animate-spin self-center text-muted-foreground" />
          )}
          {frequencia && <ResumoFrequencia frequencia={frequencia} />}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Fechar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
