'use client'

import { useFormContext } from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ProfessorFormValues } from "./professor-form"

type DadosField = keyof Pick<
  ProfessorFormValues,
  "nome" | "cpf" | "idade" | "dataNascimento" | "cargaHoraria"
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
    span: "col-span-12 md:col-span-6",
    type: "date",
  },
  { name: "cargaHoraria", label: "Carga Horária", span: "col-span-12 md:col-span-6" },
]

export default function DadosPessoais() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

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
    </div>
  )
}
