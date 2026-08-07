'use client'

import { useFormContext } from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ProfessorFormValues } from "./professor-form"

type BancarioField = keyof Pick<ProfessorFormValues, "banco" | "agencia" | "conta" | "pix">

const fields: { name: BancarioField; label: string; span: string }[] = [
  { name: "banco", label: "Banco", span: "col-span-12 md:col-span-6" },
  { name: "agencia", label: "Agência", span: "col-span-6 md:col-span-3" },
  { name: "conta", label: "Conta", span: "col-span-6 md:col-span-3" },
  { name: "pix", label: "Chave Pix", span: "col-span-12 md:col-span-6" },
]

export default function DadosBancarios() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

  return (
    <div className="flex flex-col gap-5">
      <p className="rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground">
        Opcional. Preencha para registrar os dados bancários usados no pagamento do
        professor.
      </p>

      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        {fields.map(({ name, label, span }) => (
          <div key={name} className={span}>
            <Label htmlFor={name} className="mb-1.5">
              {label}
            </Label>
            <Input id={name} placeholder={label} {...register(name)} />
            {errors[name] && (
              <p className="mt-1 text-xs text-destructive">{errors[name]?.message}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
