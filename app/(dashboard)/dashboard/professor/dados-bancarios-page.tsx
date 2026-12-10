'use client'

import { useFormContext } from "react-hook-form"

import { atributosDoCampo, CampoLabel, ErroCampo } from "@/components/form/campos"
import { Input } from "@/components/ui/input"
import type { ProfessorFormValues } from "./professor-form"

type BancarioField = keyof Pick<ProfessorFormValues, "banco" | "agencia" | "conta" | "pix">

const fields: { name: BancarioField; label: string; span: string }[] = [
  { name: "banco", label: "Banco", span: "col-span-12 md:col-span-6" },
  { name: "agencia", label: "Agência", span: "col-span-6 md:col-span-3" },
  { name: "conta", label: "Conta", span: "col-span-6 md:col-span-3" },
  { name: "pix", label: "Chave Pix", span: "col-span-12 md:col-span-6" },
]

export default function DadosBancarios({ readOnly = false }: { readOnly?: boolean }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

  return (
    <div className="flex flex-col gap-5">
      <p className="rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground">
        Dados bancários usados no pagamento do professor.
      </p>

      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        {fields.map(({ name, label, span }) => (
          <div key={name} className={span}>
            <CampoLabel htmlFor={name} obrigatorio={!readOnly}>
              {label}
            </CampoLabel>
            <Input
              id={name}
              placeholder={label}
              {...register(name)}
              {...atributosDoCampo(name, errors[name], !readOnly)}
            />
            <ErroCampo id={name} mensagem={errors[name]?.message} />
          </div>
        ))}
      </div>
    </div>
  )
}
