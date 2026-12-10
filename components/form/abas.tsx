'use client'

import { cn } from "@/lib/utils"

export interface Aba<T extends string> {
  id: T
  label: string
  /** Quantidade de campos em branco ou inválidos na aba. */
  pendencias: number
}

/** Quantos campos têm erro; `erro` é um item de `formState.errors` do react-hook-form. */
export function contarErros(erro: unknown): number {
  if (!erro || typeof erro !== "object") return 0
  if ("type" in erro || "message" in erro) return 1
  return Object.values(erro).reduce<number>((total, item) => total + contarErros(item), 0)
}

export function AbasFormulario<T extends string>({
  abas,
  ativa,
  onChange,
}: {
  abas: Aba<T>[]
  ativa: T
  onChange: (id: T) => void
}) {
  return (
    <div className="flex overflow-x-auto border-b">
      {abas.map(({ id, label, pendencias }) => (
        <button
          key={id}
          type="button"
          aria-current={ativa === id ? "true" : undefined}
          onClick={() => onChange(id)}
          className={cn(
            "flex-1 cursor-pointer border-b-2 px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors",
            ativa === id
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            {label}
            {pendencias > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-destructive/10 px-1.5 text-xs text-destructive">
                {pendencias}
                <span className="sr-only"> campo(s) em branco ou inválido(s)</span>
              </span>
            )}
          </span>
        </button>
      ))}
    </div>
  )
}

export function ResumoPendencias<T extends string>({ abas }: { abas: Aba<T>[] }) {
  const pendentes = abas.filter((aba) => aba.pendencias > 0)
  if (pendentes.length === 0) return null

  return (
    <p className="text-sm text-destructive" role="alert">
      Há campos em branco ou inválidos em:{" "}
      {pendentes.map((aba) => `${aba.label} (${aba.pendencias})`).join(", ")}.
    </p>
  )
}
