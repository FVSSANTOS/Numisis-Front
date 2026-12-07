'use client'

import { Check, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatarData, hojeISO } from "@/lib/datas"
import type { ChamadaResumo } from "@/types/chamada"

interface ChamadaToolbarProps {
  data: string
  onDataChange: (data: string) => void
  carregando: boolean
  pronta: boolean
  realizada: boolean
  alterada: boolean
  salvando: boolean
  erro: string | null
  recentes: ChamadaResumo[]
  semAlunos: boolean
  onConfirmar: () => void
}

function situacaoDaChamada({ carregando, pronta, realizada, alterada }: ChamadaToolbarProps) {
  if (carregando) return "Carregando chamada..."
  if (!pronta) return ""
  if (alterada) return "Há alterações não salvas."
  return realizada ? "Chamada registrada." : "Chamada ainda não registrada."
}

export function ChamadaToolbar(props: ChamadaToolbarProps) {
  const { data, onDataChange, pronta, realizada, alterada, salvando, erro, recentes } = props

  return (
    <section aria-label="Chamada" className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dataChamada">Data da aula</Label>
          <Input
            id="dataChamada"
            type="date"
            className="w-44"
            max={hojeISO()}
            value={data}
            disabled={salvando}
            onChange={(event) => {
              const novaData = event.target.value
              // Ignora o campo vazio e datas futuras digitadas à mão.
              if (novaData && novaData <= hojeISO()) onDataChange(novaData)
            }}
          />
        </div>

        <div className="flex items-center gap-3">
          <p className="text-xs text-muted-foreground" role="status">
            {situacaoDaChamada(props)}
          </p>
          <Button
            type="button"
            disabled={!pronta || salvando || props.semAlunos || (realizada && !alterada)}
            onClick={props.onConfirmar}
          >
            {salvando ? <Loader2 className="animate-spin" /> : <Check />}
            {realizada ? "Salvar correção" : "Confirmar chamada"}
          </Button>
        </div>
      </div>

      {recentes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Últimas chamadas:</span>
          {recentes.map((chamada) => (
            <Button
              key={chamada.data}
              type="button"
              size="sm"
              variant={chamada.data === data ? "default" : "outline"}
              aria-pressed={chamada.data === data}
              disabled={salvando}
              onClick={() => onDataChange(chamada.data)}
            >
              {formatarData(chamada.data)} · {chamada.faltas} falta(s)
            </Button>
          ))}
        </div>
      )}

      {erro && (
        <p className="text-sm text-destructive" role="alert">
          {erro}
        </p>
      )}
    </section>
  )
}
