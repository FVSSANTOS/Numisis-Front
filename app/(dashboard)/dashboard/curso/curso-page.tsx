'use client'

import { useFormContext } from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { CursoFormValues } from "./curso-form"

export default function DadosCurso() {
  const {
    register,
    formState: { errors },
  } = useFormContext<CursoFormValues>()

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Label htmlFor="nome" className="mb-1.5">
          Nome
        </Label>
        <Input id="nome" placeholder="Nome do curso" {...register("nome")} />
        {errors.nome && <p className="mt-1 text-xs text-destructive">{errors.nome.message}</p>}
      </div>

      <div>
        <Label htmlFor="descricao" className="mb-1.5">
          Descrição
        </Label>
        <Textarea
          id="descricao"
          placeholder="Descrição do curso"
          rows={4}
          {...register("descricao")}
        />
        {errors.descricao && (
          <p className="mt-1 text-xs text-destructive">{errors.descricao.message}</p>
        )}
      </div>
    </div>
  )
}
