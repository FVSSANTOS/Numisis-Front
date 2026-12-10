"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ImageOff, Loader2, Megaphone, Pin, Trash2, X } from "lucide-react"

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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/http"
import { getSessionUser } from "@/lib/session"
import { cn } from "@/lib/utils"
import * as avisosService from "@/services/avisos"
import type { Aviso } from "@/types/aviso"

const ROTACOES_AVISO = ["-rotate-2", "rotate-1", "rotate-2", "-rotate-1", "rotate-3", "-rotate-3"] as const

/** "2026-12-09T11:30:00.123" → "09/12/2026". O LocalDateTime do backend não traz fuso. */
function formatarDataAviso(iso: string): string {
  const data = new Date(iso)
  return Number.isNaN(data.getTime()) ? "" : data.toLocaleDateString("pt-BR")
}

/** Imagem vinda direto do bucket. Se a URL falhar (ex.: bucket sem acesso público), mostra um aviso visual. */
function ImagemAviso({ src, className }: { src: string; className?: string }) {
  const [falhou, setFalhou] = useState(false)

  if (falhou) {
    return (
      <div
        className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)}
        role="img"
        aria-label="Imagem indisponível"
      >
        <ImageOff className="size-5" aria-hidden />
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a imagem já é servida pela CDN do R2
    <img src={src} alt="" loading="lazy" onError={() => setFalhou(true)} className={className} />
  )
}

export default function DashboardPage() {
  const session = getSessionUser()
  const isAdmin = session?.role === "ADMIN"

  const [avisos, setAvisos] = useState<Aviso[]>([])
  const [statusLista, setStatusLista] = useState<"loading" | "error" | "ready">("loading")
  const [erroLista, setErroLista] = useState<string | null>(null)

  const [titulo, setTitulo] = useState("")
  const [conteudo, setConteudo] = useState("")
  const [imagem, setImagem] = useState<File | null>(null)
  const [previewLocal, setPreviewLocal] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState<string | null>(null)

  const [excluindoId, setExcluindoId] = useState<number | null>(null)
  const [erroExclusao, setErroExclusao] = useState<string | null>(null)

  const [avisoAmpliado, setAvisoAmpliado] = useState<Aviso | null>(null)

  const buscarAvisos = useCallback(() => {
    avisosService
      .listarAvisos()
      .then((resultado) => {
        setAvisos(resultado.content)
        setErroLista(null)
        setStatusLista("ready")
      })
      .catch((error) => {
        setErroLista(error instanceof ApiError ? error.message : "Erro ao carregar avisos")
        setStatusLista("error")
      })
  }, [])

  // Recarregamento acionado por ação do usuário (mostra o estado de carregamento).
  const carregarLista = useCallback(() => {
    setStatusLista("loading")
    buscarAvisos()
  }, [buscarAvisos])

  useEffect(() => {
    buscarAvisos()
  }, [buscarAvisos])

  // O preview é um blob: URL; precisa ser liberado ao trocar/remover a imagem e ao sair da página.
  const previewRef = useRef<string | null>(null)

  const definirImagem = useCallback((arquivo: File | null) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = arquivo ? URL.createObjectURL(arquivo) : null
    setPreviewLocal(previewRef.current)
    setImagem(arquivo)
  }, [])

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    []
  )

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

  const escolherImagem = (arquivo: File) => {
    const erro = avisosService.validarImagem(arquivo)
    if (erro) {
      setErroEnvio(erro)
      return
    }
    setErroEnvio(null)
    definirImagem(arquivo)
  }

  const limparFormulario = () => {
    setTitulo("")
    setConteudo("")
    definirImagem(null)
    setErroEnvio(null)
  }

  const publicarAviso = async () => {
    if (!isAdmin) return
    if (!titulo.trim()) {
      setErroEnvio("O título do aviso é obrigatório.")
      return
    }

    setEnviando(true)
    setErroEnvio(null)
    try {
      await avisosService.criarAviso({ titulo: titulo.trim(), conteudo: conteudo.trim(), imagem })
      limparFormulario()
      carregarLista()
    } catch (error) {
      setErroEnvio(error instanceof ApiError ? error.message : "Erro ao publicar aviso")
    } finally {
      setEnviando(false)
    }
  }

  const excluirAviso = async (id: number) => {
    if (!isAdmin) return

    setExcluindoId(id)
    setErroExclusao(null)
    try {
      await avisosService.excluirAviso(id)
      if (avisoAmpliado?.id === id) setAvisoAmpliado(null)
      carregarLista()
    } catch (error) {
      setErroExclusao(error instanceof ApiError ? error.message : "Erro ao remover aviso")
    } finally {
      setExcluindoId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Avisos e comunicados da escola</p>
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
            <p className="text-sm text-muted-foreground">Clique em um aviso para ler por completo.</p>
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
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm text-destructive" role="alert">
                {erroLista}
              </p>
              <Button variant="outline" onClick={carregarLista}>
                Tentar novamente
              </Button>
            </div>
          )}

          {erroExclusao && (
            <p className="mb-4 text-center text-sm text-destructive" role="alert">
              {erroExclusao}
            </p>
          )}

          {statusLista === "ready" && avisos.length === 0 && (
            <p className="flex h-48 items-center justify-center text-center text-sm text-muted-foreground">
              Nenhum aviso no quadro ainda.
            </p>
          )}

          {statusLista === "ready" && avisos.length > 0 && (
            <ul className="flex flex-wrap items-start justify-center gap-8 sm:gap-10">
              {avisos.map((aviso, index) => {
                const excluindo = excluindoId === aviso.id
                const rotacao = ROTACOES_AVISO[index % ROTACOES_AVISO.length]

                return (
                  <li
                    key={aviso.id}
                    className={cn("relative transition-transform hover:z-10 hover:scale-[1.02]", rotacao)}
                  >
                    <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
                      <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md ring-2 ring-primary/25">
                        <Pin className="size-3.5" aria-hidden />
                      </span>
                    </div>

                    <article className="group w-[min(100%,14rem)] overflow-hidden rounded-lg border border-border bg-card p-2 pb-3 shadow-md sm:w-56">
                      <button
                        type="button"
                        onClick={() => setAvisoAmpliado(aviso)}
                        className="block w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={`Abrir aviso ${aviso.titulo}`}
                      >
                        {aviso.imagemUrl && (
                          <ImagemAviso
                            src={aviso.imagemUrl}
                            className="mb-2 aspect-[4/3] w-full rounded-md object-cover"
                          />
                        )}
                        <span className="block line-clamp-2 px-0.5 text-sm font-semibold">
                          {aviso.titulo}
                        </span>
                        {aviso.conteudo && (
                          <span className="mt-1 block line-clamp-3 px-0.5 text-xs text-muted-foreground">
                            {aviso.conteudo}
                          </span>
                        )}
                        <span className="mt-2 block px-0.5 text-[11px] text-muted-foreground">
                          {formatarDataAviso(aviso.dataPublicacao)}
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
                                  O aviso &quot;{aviso.titulo}&quot; será retirado do quadro
                                  permanentemente.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => excluirAviso(aviso.id)}>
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
              Informe um título e, se quiser, um texto e uma imagem (JPEG, PNG ou WebP, até 5 MB).
            </p>

            <div className="mt-4 flex flex-col gap-4">
              <div>
                <Label htmlFor="aviso-titulo" className="mb-1.5">
                  Título
                </Label>
                <Input
                  id="aviso-titulo"
                  placeholder="Título do aviso"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  disabled={enviando}
                />
              </div>

              <div>
                <Label htmlFor="aviso-conteudo" className="mb-1.5">
                  Texto (opcional)
                </Label>
                <Textarea
                  id="aviso-conteudo"
                  placeholder="Escreva o comunicado"
                  rows={3}
                  maxLength={2000}
                  value={conteudo}
                  onChange={(e) => setConteudo(e.target.value)}
                  disabled={enviando}
                />
              </div>

              {imagem && previewLocal ? (
                <div className="flex gap-4 rounded-lg border border-border bg-background p-4 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element -- preview local (blob:) */}
                  <img
                    src={previewLocal}
                    alt="Pré-visualização do aviso"
                    className="size-24 rounded-md object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-center gap-2">
                    <p className="truncate text-sm font-medium">{imagem.name}</p>
                    <button
                      type="button"
                      onClick={() => definirImagem(null)}
                      disabled={enviando}
                      className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-destructive disabled:opacity-50"
                    >
                      <X className="size-4" />
                      Remover imagem
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-background p-6 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent/50">
                  <Pin className="mb-2 size-5 text-primary" aria-hidden />
                  Escolher imagem do aviso (opcional)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={enviando}
                    onChange={(e) => {
                      const arquivo = e.target.files?.[0]
                      if (arquivo) escolherImagem(arquivo)
                      e.target.value = ""
                    }}
                  />
                </label>
              )}
            </div>

            {erroEnvio && (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {erroEnvio}
              </p>
            )}

            <Button
              type="button"
              onClick={publicarAviso}
              disabled={enviando || !titulo.trim()}
              className="mt-4"
            >
              {enviando && <Loader2 className="size-4 animate-spin" />}
              {enviando ? "Publicando…" : "Publicar no quadro"}
            </Button>
          </footer>
        )}
      </section>

      {avisoAmpliado && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Aviso: ${avisoAmpliado.titulo}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm dark:bg-black/90"
          onClick={() => setAvisoAmpliado(null)}
        >
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="absolute right-4 top-4 z-10"
            onClick={() => setAvisoAmpliado(null)}
            aria-label="Fechar aviso"
          >
            <X className="size-5" />
          </Button>

          <article
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-y-auto rounded-lg bg-card text-card-foreground shadow-2xl ring-1 ring-border"
            onClick={(e) => e.stopPropagation()}
          >
            {avisoAmpliado.imagemUrl && (
              <ImagemAviso
                src={avisoAmpliado.imagemUrl}
                className="max-h-[60vh] w-full object-contain bg-muted"
              />
            )}
            <div className="space-y-2 p-5">
              <h2 className="text-lg font-semibold tracking-tight">{avisoAmpliado.titulo}</h2>
              <p className="text-xs text-muted-foreground">
                Publicado em {formatarDataAviso(avisoAmpliado.dataPublicacao)}
              </p>
              {avisoAmpliado.conteudo && (
                <p className="whitespace-pre-line text-sm">{avisoAmpliado.conteudo}</p>
              )}
            </div>
          </article>
        </div>
      )}
    </div>
  )
}
