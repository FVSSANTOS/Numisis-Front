'use client'

import { useFormContext } from "react-hook-form"

import { atributosDoCampo, CampoLabel, ErroCampo } from "@/components/form/campos"
import { Input } from "@/components/ui/input"
import { comMascara, mascaraCpf } from "@/lib/mascaras"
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

export default function DadosPessoais({ readOnly = false }: { readOnly?: boolean }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-5">
      {fields.map(({ name, label, span, type }) => (
        <div key={name} className={span}>
          <CampoLabel htmlFor={name} obrigatorio={!readOnly}>
            {label}
          </CampoLabel>
          <Input
            id={name}
            type={type ?? "text"}
            placeholder={name === "cpf" ? "000.000.000-00" : label}
            {...(name === "cpf" ? comMascara(register(name), mascaraCpf) : register(name))}
            inputMode={name === "cpf" ? "numeric" : undefined}
            {...atributosDoCampo(name, errors[name], !readOnly)}
          />
          <ErroCampo id={name} mensagem={errors[name]?.message} />
        </div>
      ))}
    </div>
  )
}
