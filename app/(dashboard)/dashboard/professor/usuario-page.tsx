'use client'

import { useFormContext } from "react-hook-form"
import { CheckCircle2 } from "lucide-react"

import { atributosDoCampo, CampoLabel, ErroCampo } from "@/components/form/campos"
import { Input } from "@/components/ui/input"
import type { ProfessorFormValues } from "./professor-form"

export default function Usuario({
  existingLogin,
  readOnly = false,
}: {
  existingLogin: string | null
  readOnly?: boolean
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

  const hasUsuario = Boolean(existingLogin)
  const senhaObrigatoria = !readOnly && !hasUsuario

  return (
    <div className="flex flex-col gap-5">
      {hasUsuario ? (
        <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="size-3.5 shrink-0" />
          Este professor já possui usuário cadastrado. Preencha uma nova senha abaixo
          apenas se quiser alterá-la.
        </p>
      ) : (
        <p className="rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground">
          Defina o login e a senha de acesso ao sistema (perfil Professor).
        </p>
      )}

      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        <div className="col-span-12 md:col-span-6">
          <CampoLabel htmlFor="usuarioLogin" obrigatorio={!readOnly}>Login</CampoLabel>
          <Input
            id="usuarioLogin"
            placeholder="Login de acesso"
            autoComplete="off"
            {...register("usuarioLogin")}
            readOnly={hasUsuario}
            {...atributosDoCampo("usuarioLogin", errors.usuarioLogin, !readOnly)}
          />
          <ErroCampo id="usuarioLogin" mensagem={errors.usuarioLogin?.message} />
        </div>

        <div className="col-span-6 md:col-span-3">
          <CampoLabel htmlFor="usuarioSenha" obrigatorio={senhaObrigatoria}>
            {hasUsuario ? "Nova senha" : "Senha"}
          </CampoLabel>
          <Input
            id="usuarioSenha"
            type="password"
            placeholder={hasUsuario ? "Deixe em branco para manter" : undefined}
            autoComplete="new-password"
            {...register("usuarioSenha", { deps: ["usuarioConfirmarSenha"] })}
            {...atributosDoCampo("usuarioSenha", errors.usuarioSenha, senhaObrigatoria)}
          />
          <ErroCampo id="usuarioSenha" mensagem={errors.usuarioSenha?.message} />
        </div>

        <div className="col-span-6 md:col-span-3">
          <CampoLabel htmlFor="usuarioConfirmarSenha" obrigatorio={senhaObrigatoria}>Confirmar senha</CampoLabel>
          <Input
            id="usuarioConfirmarSenha"
            type="password"
            autoComplete="new-password"
            {...register("usuarioConfirmarSenha")}
            {...atributosDoCampo("usuarioConfirmarSenha", errors.usuarioConfirmarSenha, senhaObrigatoria)}
          />
          <ErroCampo id="usuarioConfirmarSenha" mensagem={errors.usuarioConfirmarSenha?.message} />
        </div>
      </div>
    </div>
  )
}
