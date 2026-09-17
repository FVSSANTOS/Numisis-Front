"use client"

import { useCallback, useEffect, useState } from "react"
import { Loader2, Megaphone, Pin, Trash2, X } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/http"
import { cn } from "@/lib/utils"
import { getSessionUser } from "@/lib/session"
import * as crud from "@/services/crud"

const ENTIDADE_ARQUIVOS = "arquivos"

const ROTACOES_AVISO = ["-rotate-2", "rotate-1", "rotate-2", "-rotate-1", "rotate-3", "-rotate-3"] as const

function nomeArquivoDaUrl(url: string): string {
  try {
    const segmento = new URL(url).pathname.split("/").pop()
    return segmento ? decodeURIComponent(segmento) : url
  } catch {
    const segmento = url.split("/").pop()
    return segmento ? decodeURIComponent(segmento) : url
  }
}

export default function DashboardPage() {
  const session = getSessionUser()
  const isAdmin = session?.role === "ADMIN"

  const [urlsServidor, setUrlsServidor] = useState<string[]>([])
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({})
  const [statusLista, setStatusLista] = useState<"loading" | "error" | "ready">("loading")
  const [erroLista, setErroLista] = useState<string | null>(null)

  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(null)
  const [previewLocal, setPreviewLocal] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState<string | null>(null)
  const [excluindoNome, setExcluindoNome] = useState<string | null>(null)
  const [erroExclusao, setErroExclusao] = useState<string | null>(null)

  const [avisoAmpliado, setAvisoAmpliado] = useState<{ nome: string; src: string } | null>(null)

  const carregarLista = useCallback(() => {
    setStatusLista("loading")
    crud
      .listarArquivos(ENTIDADE_ARQUIVOS)
      .then((urls) => {
        setUrlsServidor(urls)
        setErroLista(null)
        setStatusLista("ready")
      })
      .catch((error) => {
        setErroLista(error instanceof ApiError ? error.message : "Erro ao carregar avisos")
        setStatusLista("error")
      })
  }, [])

  useEffect(() => {
    carregarLista()
  }, [carregarLista])

  useEffect(() => {
    if (statusLista !== "ready" || urlsServidor.length === 0) {
      setPreviewUrls((prev) => {
        Object.values(prev).forEach((u) => URL.revokeObjectURL(u))
        return {}
      })
      return
    }

    let cancelado = false
    const blobs: Record<string, string> = {}

    void (async () => {
      await Promise.all(
        urlsServidor.map(async (url) => {
          const nome = nomeArquivoDaUrl(url)
          try {
            const blobUrl = await crud.obterBlobUrlImagem(ENTIDADE_ARQUIVOS, nome)
            if (!cancelado) blobs[nome] = blobUrl
          } catch {
            /* preview individual falhou; demais avisos seguem */
          }
        })
      )
      if (!cancelado) setPreviewUrls(blobs)
    })()

    return () => {
      cancelado = true
      Object.values(blobs).forEach((u) => URL.revokeObjectURL(u))
    }
  }, [statusLista, urlsServidor])

  useEffect(() => {
    if (!arquivoSelecionado) {
      setPreviewLocal(null)
      return
    }
    const url = URL.createObjectURL(arquivoSelecionado)
    setPreviewLocal(url)
    return () => URL.revokeObjectURL(url)
  }, [arquivoSelecionado])

  useEffect(() => {
    if (!avisoAmpliado) return

    const fecharComEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAvisoAmpliado(null)
    }

    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", fecharComEscape)
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", fecharComEscape)
    }
  }, [avisoAmpliado])

  const limparSelecao = () => {
    setArquivoSelecionado(null)
    setErroEnvio(null)
  }

  const salvarImagem = async () => {
    if (!arquivoSelecionado || !isAdmin) return

    setEnviando(true)
    setErroEnvio(null)
    try {
      await crud.salvarImagem(ENTIDADE_ARQUIVOS, arquivoSelecionado)
      limparSelecao()
      carregarLista()
    } catch (error) {
      setErroEnvio(error instanceof ApiError ? error.message : "Erro ao publicar aviso")
    } finally {
      setEnviando(false)
    }
  }

  const excluirImagem = async (nome: string) => {
    if (!isAdmin) return

    setExcluindoNome(nome)
    setErroExclusao(null)
    try {
      await crud.excluirImagem(ENTIDADE_ARQUIVOS, nome)
      if (avisoAmpliado?.nome === nome) setAvisoAmpliado(null)
      setExcluindoNome(null)
      carregarLista()
    } catch (error) {
      setErroExclusao(error instanceof ApiError ? error.message : "Erro ao remover aviso")
      setExcluindoNome(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Avisos e comunicados da escola
        </p>
      </div>

      <section
        aria-labelledby="quadro-avisos-titulo"
        className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm"
      >
        <header className="flex items-center gap-2 border-b bg-muted/40 px-5 py-4">
          <Megaphone className="size-5 text-primary" aria-hidden />
          <div>
            <h2 id="quadro-avisos-titulo" className="font-semibold tracking-tight">
              Quadro de avisos
            </h2>
            <p className="text-sm text-muted-foreground">
              {isAdmin
                ? "Publique um aviso por vez. Clique em um cartaz para ver em tamanho completo."
                : "Clique em um aviso para ampliar."}
            </p>
          </div>
        </header>

        <div className="relative min-h-[320px] bg-gradient-to-br from-primary/8 via-muted to-accent/40 p-6 sm:p-8">
          {statusLista === "loading" && (
            <div className="flex h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Carregando avisos…
            </div>
          )}

          {statusLista === "error" && (
            <p className="text-center text-sm text-destructive" role="alert">
              {erroLista}
            </p>
          )}

          {erroExclusao && (
            <p className="mb-4 text-center text-sm text-destructive" role="alert">
              {erroExclusao}
            </p>
          )}

          {statusLista === "ready" && urlsServidor.length === 0 && (
            <p className="flex h-48 items-center justify-center text-center text-sm text-muted-foreground">
              Nenhum aviso no quadro ainda.
            </p>
          )}

          {statusLista === "ready" && urlsServidor.length > 0 && (
            <ul className="flex flex-wrap items-start justify-center gap-8 sm:gap-10">
              {urlsServidor.map((url, index) => {
                const nome = nomeArquivoDaUrl(url)
                const src = previewUrls[nome]
                const excluindo = excluindoNome === nome
                const rotacao = ROTACOES_AVISO[index % ROTACOES_AVISO.length]

                return (
                  <li key={nome} className={cn("relative transition-transform hover:z-10 hover:scale-[1.02]", rotacao)}>
                    <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
                      <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md ring-2 ring-primary/25">
                        <Pin className="size-3.5" aria-hidden />
                      </span>
                    </div>

                    <article className="group w-[min(100%,14rem)] overflow-hidden rounded-lg border border-border bg-card p-2 pb-3 shadow-md sm:w-56">
                      <button
                        type="button"
                        disabled={!src}
                        onClick={() => src && setAvisoAmpliado({ nome, src })}
                        className="relative block w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait"
                        aria-label={src ? `Ampliar aviso ${nome}` : `Carregando aviso ${nome}`}
                      >
                        {src ? (
                          <img
                            src={src}
                            alt=""
                            className="aspect-[4/3] w-full rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[4/3] items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />
                          </div>
                        )}
                        <span className="mt-2 block line-clamp-2 px-0.5 text-xs font-medium text-muted-foreground group-hover:text-foreground">
                          {nome}
                        </span>
                      </button>

                      {isAdmin && (
                        <div className="mt-2 flex justify-end border-t border-dashed border-border pt-2">
                          <AlertDialog>
                            <AlertDialogTrigger>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 text-destructive hover:text-destructive"
                                disabled={excluindo}
                              >
                                {excluindo ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <Trash2 className="size-4" />
                                )}
                                Remover
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remover aviso?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  O aviso &quot;{nome}&quot; será retirado do quadro permanentemente.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => excluirImagem(nome)}>
                                  Remover
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      )}
                    </article>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {isAdmin && (
          <footer className="border-t bg-muted/30 px-5 py-5">
            <h3 className="text-sm font-medium">Fixar novo aviso</h3>
            <p className="text-sm text-muted-foreground">
              Envie uma imagem por vez para publicar no quadro.
            </p>

            {arquivoSelecionado && previewLocal && (
              <div className="mt-4 flex gap-4 rounded-lg border border-border bg-background p-4 shadow-sm">
                <img
                  src={previewLocal}
                  alt="Pré-visualização do aviso"
                  className="size-24 rounded-md object-cover"
                />
                <div className="flex flex-1 flex-col justify-center gap-2">
                  <p className="truncate text-sm font-medium">{arquivoSelecionado.name}</p>
                  <button
                    type="button"
                    onClick={limparSelecao}
                    disabled={enviando}
                    className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-destructive disabled:opacity-50"
                  >
                    <X className="size-4" />
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {!arquivoSelecionado && (
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-background p-6 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent/50">
                <Pin className="mb-2 size-5 text-primary" aria-hidden />
                Escolher imagem do aviso
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const arquivo = e.target.files?.[0]
                    if (arquivo) {
                      setArquivoSelecionado(arquivo)
                      setErroEnvio(null)
                    }
                    e.target.value = ""
                  }}
                />
              </label>
            )}

            {erroEnvio && (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {erroEnvio}
              </p>
            )}

            {arquivoSelecionado && (
              <Button
                type="button"
                onClick={salvarImagem}
                disabled={enviando}
                className="mt-4"
              >
                {enviando && <Loader2 className="size-4 animate-spin" />}
                {enviando ? "Publicando…" : "Publicar no quadro"}
              </Button>
            )}
          </footer>
        )}
      </section>

      {avisoAmpliado && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização: ${avisoAmpliado.nome}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm dark:bg-black/90"
          onClick={() => setAvisoAmpliado(null)}
        >
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="absolute right-4 top-4 z-10"
            onClick={() => setAvisoAmpliado(null)}
            aria-label="Fechar visualização"
          >
            <X className="size-5" />
          </Button>

          <figure
            className="relative max-h-[90vh] max-w-[min(100%,56rem)]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={avisoAmpliado.src}
              alt={avisoAmpliado.nome}
              className="max-h-[85vh] w-auto max-w-full rounded-lg object-contain shadow-2xl ring-1 ring-border"
            />
            <figcaption className="mt-3 text-center text-sm text-primary-foreground/90">
              {avisoAmpliado.nome}
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  )
}
