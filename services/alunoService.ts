import { apiFetch } from "@/lib/http"
import type { AuthResponse, PageResponse } from "@/types/api"
import type { AlunoCompleto, AlunoDTO, AlunoPayload } from "@/types/aluno"

interface ListarParams {
  page?: number
  size?: number
  sort?: string
}

export async function listar(params: ListarParams = {}): Promise<PageResponse<AlunoDTO>> {
  const query = new URLSearchParams()
  if (params.page !== undefined) query.set("page", String(params.page))
  if (params.size !== undefined) query.set("size", String(params.size))
  if (params.sort) query.set("sort", params.sort)

  const response = await apiFetch<AuthResponse<PageResponse<AlunoDTO>>>(
    `/api/alunos?${query.toString()}`
  )
  return response.dado
}

export async function buscarPorId(id: number): Promise<AlunoDTO> {
  const response = await apiFetch<AuthResponse<AlunoDTO>>(`/api/alunos/${id}`)
  return response.dado
}

export async function criar(payload: AlunoPayload): Promise<AlunoCompleto> {
  const response = await apiFetch<AuthResponse<AlunoCompleto>>("/api/alunos", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return response.dado
}

export async function atualizar(id: number, payload: AlunoPayload): Promise<AlunoCompleto> {
  const response = await apiFetch<AuthResponse<AlunoCompleto>>(`/api/alunos/${id}`, {
    method: "PUT",
    body: JSON.stringify({ ...payload, id }),
  })
  return response.dado
}

export async function excluir(id: number): Promise<void> {
  await apiFetch<void>(`/api/alunos/${id}`, { method: "DELETE" })
}
