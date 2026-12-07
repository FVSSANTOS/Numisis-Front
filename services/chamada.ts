import { api } from "@/lib/http"
import type { AuthResponse, PageResponse } from "@/types/api"
import type { Chamada, ChamadaPayload, ChamadaResumo, Frequencia } from "@/types/chamada"

const urlChamadas = (turmaId: number) => `/api/turmas/${turmaId}/chamadas`

export async function listarChamadas(
  turmaId: number,
  size: number
): Promise<PageResponse<ChamadaResumo>> {
  const { data } = await api.get<AuthResponse<PageResponse<ChamadaResumo>>>(urlChamadas(turmaId), {
    params: { size },
  })
  return data.dado
}

export async function buscarChamada(turmaId: number, dia: string): Promise<Chamada> {
  const { data } = await api.get<AuthResponse<Chamada>>(`${urlChamadas(turmaId)}/${dia}`)
  return data.dado
}

export async function salvarChamada(
  turmaId: number,
  dia: string,
  payload: ChamadaPayload
): Promise<Chamada> {
  const { data } = await api.put<AuthResponse<Chamada>>(`${urlChamadas(turmaId)}/${dia}`, payload)
  return data.dado
}

export async function buscarFrequencia(historicoId: number): Promise<Frequencia> {
  const { data } = await api.get<AuthResponse<Frequencia>>(
    `/api/historicos-disciplinas/${historicoId}/presencas`
  )
  return data.dado
}
