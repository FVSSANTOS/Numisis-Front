import { api } from "@/lib/http"
import type { AuthResponse, PageResponse } from "@/types/api"

interface ListarParams {
  page?: number
  size?: number
  sort?: string
}

/** Listagem paginada. Toda entidade responde no envelope AuthResponse<PageResponse<T>>. */
export async function listarPaginado<T>(
  entidade: string,
  params: ListarParams = {}
): Promise<PageResponse<T>> {
  const { data } = await api.get<AuthResponse<PageResponse<T>>>(`/api/${entidade}`, { params })
  return data.dado
}

/** Listagem sem paginação. Toda entidade responde no envelope AuthResponse<T[]>. */
export async function listarTodos<T>(entidade: string): Promise<T[]> {
  const { data } = await api.get<AuthResponse<T[]>>(`/api/${entidade}`)
  return data.dado
}

export async function buscarPorId<T>(entidade: string, id: number): Promise<T> {
  const { data } = await api.get<AuthResponse<T>>(`/api/${entidade}/${id}`)
  return data.dado
}

export async function criar<T>(entidade: string, payload: unknown): Promise<T> {
  const { data } = await api.post<AuthResponse<T>>(`/api/${entidade}`, payload)
  console.log("criar", data)
  return data.dado
}

export async function atualizar<T>(entidade: string, id: number, payload: unknown): Promise<T> {
  const { data } = await api.put<AuthResponse<T>>(`/api/${entidade}/${id}`, payload)
  return data.dado
}

export async function excluir(entidade: string, id: number): Promise<void> {
  await api.delete(`/api/${entidade}/${id}`)
}
