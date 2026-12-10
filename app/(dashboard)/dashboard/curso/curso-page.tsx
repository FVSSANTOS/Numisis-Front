'use client'

import { useFormContext } from "react-hook-form"

import { atributosDoCampo, CampoLabel, ErroCampo } from "@/components/form/campos"
import { Input } from "@/components/ui/input"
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
        <CampoLabel htmlFor="nome">Nome</CampoLabel>
        <Input id="nome" placeholder="Nome do curso" {...register("nome")} {...atributosDoCampo("nome", errors.nome)} />
        <ErroCampo id="nome" mensagem={errors.nome?.message} />
      </div>

      <div>
        <CampoLabel htmlFor="descricao">Descrição</CampoLabel>
        <Textarea
          id="descricao"
          placeholder="Descrição do curso"
          rows={4}
          {...register("descricao")}
          {...atributosDoCampo("descricao", errors.descricao)}
        />
        <ErroCampo id="descricao" mensagem={errors.descricao?.message} />
      </div>
    </div>
  )
}
