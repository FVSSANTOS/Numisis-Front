import { api } from "@/lib/http"
import * as crud from "@/services/crud"
import type { Aviso, AvisoPayload } from "@/types/aviso"
import type { AuthResponse, PageResponse } from "@/types/api"

const ENTIDADE = "avisos"

/** Limites validados também no backend (R2StorageService). */
export const IMAGEM_TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp"] as const
export const IMAGEM_TAMANHO_MAXIMO = 5 * 1024 * 1024

/** Retorna a mensagem de erro se a imagem for inválida, ou `null` se estiver ok. */
export function validarImagem(arquivo: File): string | null {
  if (!(IMAGEM_TIPOS_ACEITOS as readonly string[]).includes(arquivo.type)) {
    return "Formato inválido. Envie uma imagem JPEG, PNG ou WebP."
  }
  if (arquivo.size > IMAGEM_TAMANHO_MAXIMO) {
    return "A imagem deve ter no máximo 5 MB."
  }
  return null
}

/** O backend recebe multipart/form-data (não JSON) por causa da imagem. */
function montarFormData({ titulo, conteudo, imagem }: AvisoPayload): FormData {
  const form = new FormData()
  form.append("titulo", titulo)
  if (conteudo) form.append("conteudo", conteudo)
  if (imagem) form.append("imagem", imagem)
  return form
}

/** Avisos mais recentes primeiro. */
export function listarAvisos(): Promise<PageResponse<Aviso>> {
  return crud.listarPaginado<Aviso>(ENTIDADE, { page: 0, size: 30, sort: "dataPublicacao,desc" })
}

// O `api` tem application/json como padrão e, com esse header, o axios converte o FormData em
// JSON (o backend responde 415). Declarar multipart/form-data aqui desliga essa conversão; o
// axios então remove o header e o navegador gera o boundary sozinho.
export async function criarAviso(payload: AvisoPayload): Promise<Aviso> {
  const { data } = await api.post<AuthResponse<Aviso>>(`/api/${ENTIDADE}`, montarFormData(payload), {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return data.dado
}

export async function excluirAviso(id: number): Promise<void> {
  await crud.excluir(ENTIDADE, id)
}
