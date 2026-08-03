import { apiFetch } from "@/lib/http"
import type { Telefone, TelefonePayload } from "@/types/telefone"

export async function criar(payload: TelefonePayload): Promise<Telefone> {
  return apiFetch<Telefone>("/api/telefones", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function atualizar(id: number, payload: TelefonePayload): Promise<Telefone> {
  return apiFetch<Telefone>(`/api/telefones/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })
}

export async function excluir(id: number): Promise<void> {
  await apiFetch<void>(`/api/telefones/${id}`, { method: "DELETE" })
}
