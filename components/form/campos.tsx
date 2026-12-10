'use client'

import type { ComponentProps } from "react"

import { Label } from "@/components/ui/label"

export const mensagemObrigatorio = "Campo obrigatório"

/** Label de campo de formulário, com o asterisco dos obrigatórios. */
export function CampoLabel({
  children,
  obrigatorio = true,
  ...props
}: ComponentProps<typeof Label> & { obrigatorio?: boolean }) {
  return (
    <Label className="mb-1.5" {...props}>
      <span>
        {children}
        {obrigatorio && (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        )}
      </span>
    </Label>
  )
}

/** Atributos de acessibilidade de um campo, ligados ao <ErroCampo> de mesmo id. */
export function atributosDoCampo(id: string, erro?: { message?: string }, obrigatorio = true) {
  return {
    "aria-required": obrigatorio,
    "aria-invalid": Boolean(erro),
    "aria-describedby": erro ? `${id}-erro` : undefined,
  }
}

export function ErroCampo({ id, mensagem }: { id: string; mensagem?: string }) {
  if (!mensagem) return null
  return (
    <p id={`${id}-erro`} className="mt-1 text-xs text-destructive">
      {mensagem}
    </p>
  )
}

export function LegendaObrigatorios() {
  return (
    <p className="mr-auto text-xs text-muted-foreground">
      <span aria-hidden="true" className="text-destructive">
        *
      </span>{" "}
      Campos obrigatórios
    </p>
  )
}
