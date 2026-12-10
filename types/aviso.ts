export interface Aviso {
  id: number
  titulo: string
  conteudo: string | null
  /** URL pública da imagem no bucket (R2). `null` se o aviso não tem imagem. */
  imagemUrl: string | null
  /** LocalDateTime do backend, sem fuso: "2026-12-09T11:30:00.123456". */
  dataPublicacao: string
}

export interface AvisoPayload {
  titulo: string
  conteudo?: string
  /** Opcional. Na edição, sem imagem o backend mantém a atual. */
  imagem?: File | null
}
