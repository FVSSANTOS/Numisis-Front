'use client'

import { useFormContext } from "react-hook-form"
import { CheckCircle2 } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ProfessorFormValues } from "./professor-form"

export default function Usuario({ existingLogin }: { existingLogin: string | null }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

  const hasUsuario = Boolean(existingLogin)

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
          Opcional. Preencha para criar um acesso ao sistema (perfil Professor) para
          este professor. Deixe em branco para cadastrar sem login.
        </p>
      )}

      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        <div className="col-span-12 md:col-span-6">
          <Label htmlFor="usuarioLogin" className="mb-1.5">
            Login
          </Label>
          <Input
            id="usuarioLogin"
            placeholder="Login de acesso"
            autoComplete="off"
            disabled={hasUsuario}
            {...register("usuarioLogin")}
          />
          {errors.usuarioLogin && (
            <p className="mt-1 text-xs text-destructive">{errors.usuarioLogin.message}</p>
          )}
        </div>

        <div className="col-span-6 md:col-span-3">
          <Label htmlFor="usuarioSenha" className="mb-1.5">
            {hasUsuario ? "Nova senha" : "Senha"}
          </Label>
          <Input
            id="usuarioSenha"
            type="password"
            placeholder={hasUsuario ? "Deixe em branco para manter" : undefined}
            autoComplete="new-password"
            {...register("usuarioSenha")}
          />
          {errors.usuarioSenha && (
            <p className="mt-1 text-xs text-destructive">{errors.usuarioSenha.message}</p>
          )}
        </div>

        <div className="col-span-6 md:col-span-3">
          <Label htmlFor="usuarioConfirmarSenha" className="mb-1.5">
            Confirmar senha
          </Label>
          <Input
            id="usuarioConfirmarSenha"
            type="password"
            autoComplete="new-password"
            {...register("usuarioConfirmarSenha")}
          />
          {errors.usuarioConfirmarSenha && (
            <p className="mt-1 text-xs text-destructive">
              {errors.usuarioConfirmarSenha.message}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
