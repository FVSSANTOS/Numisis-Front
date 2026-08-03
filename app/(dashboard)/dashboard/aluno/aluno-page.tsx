'use client'

import { useFormContext } from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { AlunoFormValues } from "./aluno-form"

type DadosField = keyof Pick<
  AlunoFormValues,
  "nome" | "cpf" | "idade" | "dataNascimento" | "nomeMae" | "nomePai"
>

const fields: {
  name: DadosField
  label: string
  span: string
  type?: string
}[] = [
  { name: "nome", label: "Nome", span: "col-span-12 md:col-span-6" },
  { name: "cpf", label: "CPF", span: "col-span-6 md:col-span-3" },
  { name: "idade", label: "Idade", span: "col-span-6 md:col-span-3" },
  {
    name: "dataNascimento",
    label: "Data de Nascimento",
    span: "col-span-12 md:col-span-4",
    type: "date",
  },
  { name: "nomeMae", label: "Nome da Mãe", span: "col-span-12 md:col-span-4" },
  { name: "nomePai", label: "Nome do Pai", span: "col-span-12 md:col-span-4" },
]

export default function DadosPessoais() {
  const {
    register,
    formState: { errors },
  } = useFormContext<AlunoFormValues>()

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-5">
      {fields.map(({ name, label, span, type }) => (
        <div key={name} className={span}>
          <Label htmlFor={name} className="mb-1.5">
            {label}
          </Label>
          <Input id={name} type={type ?? "text"} placeholder={label} {...register(name)} />
          {errors[name] && (
            <p className="mt-1 text-xs text-destructive">{errors[name]?.message}</p>
          )}
        </div>
      ))}
      <div className="col-span-12">
        <Label htmlFor="condicaoEspecial" className="mb-1.5">
          Condição Especial
        </Label>
        <Textarea
          id="condicaoEspecial"
          placeholder="Descreva condições especiais, se houver"
          {...register("condicaoEspecial")}
        />
        {errors.condicaoEspecial && (
          <p className="mt-1 text-xs text-destructive">{errors.condicaoEspecial.message}</p>
        )}
      </div>
      <div className="col-span-12">
        <Label htmlFor="alergia" className="mb-1.5">
          Alergia
        </Label>
        <Textarea id="alergia" placeholder="Descreva alergias, se houver" {...register("alergia")} />
        {errors.alergia && (
          <p className="mt-1 text-xs text-destructive">{errors.alergia.message}</p>
        )}
      </div>
    </div>
  )
}
