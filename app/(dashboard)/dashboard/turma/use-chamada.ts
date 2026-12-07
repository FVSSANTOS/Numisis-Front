'use client'

import { useCallback, useEffect, useState } from "react"

import { ApiError } from "@/lib/http"
import { buscarChamada, listarChamadas, salvarChamada } from "@/services/chamada"
import type { Chamada, ChamadaResumo, StatusPresenca } from "@/types/chamada"

const CHAMADAS_RECENTES = 6

/** `FORA`: o aluno não constava na chamada já registrada daquela data. */
export type SituacaoNaChamada = StatusPresenca | "FORA"

export interface Marcacao {
  status: SituacaoNaChamada
  observacao: string
}

function mensagem(error: unknown, padrao: string) {
  return error instanceof ApiError ? error.message : padrao
}

/** Chamada de uma turma na data escolhida, com as alterações ainda não salvas. */
export function useChamada(turmaId: number, data: string) {
  const [chamada, setChamada] = useState<Chamada | null>(null)
  const [edicoes, setEdicoes] = useState<Record<number, Marcacao>>({})
  const [recentes, setRecentes] = useState<ChamadaResumo[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  // Enquanto a resposta da data atual não chega, a chamada anterior não vale.
  const atual = chamada?.data === data ? chamada : null

  useEffect(() => {
    let cancelado = false
    buscarChamada(turmaId, data)
      .then((resultado) => {
        if (cancelado) return
        setChamada(resultado)
        setErro(null)
      })
      .catch((error) => {
        if (!cancelado) setErro(mensagem(error, "Erro ao carregar a chamada"))
      })
    return () => {
      cancelado = true
    }
  }, [turmaId, data])

  const carregarRecentes = useCallback(() => {
    listarChamadas(turmaId, CHAMADAS_RECENTES)
      .then((result) => setRecentes(result.content))
      .catch(() => setRecentes([]))
  }, [turmaId])

  useEffect(() => {
    carregarRecentes()
  }, [carregarRecentes])

  // Numa chamada nova todos começam presentes.
  const marcacaoDe = useCallback(
    (historicoId: number): Marcacao => {
      if (edicoes[historicoId]) return edicoes[historicoId]
      const salva = atual?.presencas.find((presenca) => presenca.historicoId === historicoId)
      if (salva) return { status: salva.status, observacao: salva.observacao ?? "" }
      return { status: atual?.realizada ? "FORA" : "PRESENTE", observacao: "" }
    },
    [atual, edicoes]
  )

  const marcar = useCallback((historicoId: number, marcacao: Marcacao) => {
    setEdicoes((anteriores) => ({ ...anteriores, [historicoId]: marcacao }))
  }, [])

  const descartar = useCallback(() => {
    setEdicoes({})
    setErro(null)
  }, [])

  /** Salva a chamada inteira. Devolve `true` se deu certo. */
  const confirmar = async (historicoIds: number[]) => {
    const presencas = historicoIds.flatMap((historicoId) => {
      const { status, observacao } = marcacaoDe(historicoId)
      if (status === "FORA") return []
      return [
        {
          historicoId,
          status,
          observacao: status === "PRESENTE" ? null : observacao.trim() || null,
        },
      ]
    })

    setSalvando(true)
    setErro(null)
    try {
      setChamada(await salvarChamada(turmaId, data, { presencas }))
      setEdicoes({})
      carregarRecentes()
      return true
    } catch (error) {
      setErro(mensagem(error, "Erro ao salvar a chamada"))
      return false
    } finally {
      setSalvando(false)
    }
  }

  return {
    carregando: atual === null && erro === null,
    pronta: atual !== null,
    realizada: atual?.realizada ?? false,
    alterada: Object.keys(edicoes).length > 0,
    recentes,
    erro,
    salvando,
    marcacaoDe,
    marcar,
    descartar,
    confirmar,
  }
}
