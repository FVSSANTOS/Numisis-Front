'use client'

import { useFieldArray, useFormContext } from "react-hook-form"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ProfessorFormValues } from "./professor-form"

export default function Contato({ readOnly = false }: { readOnly?: boolean }) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: "telefones",
    keyName: "fieldId",
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        <div className="col-span-12 md:col-span-6">
          <Label htmlFor="email" className="mb-1.5">
            E-mail
          </Label>
          <Input id="email" type="email" placeholder="E-mail" {...register("email")} />
          {errors.email && (
            <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Telefones</h3>
          {!readOnly && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ numero: "", tipo: "" })}
            >
              <Plus />
              Adicionar telefone
            </Button>
          )}
        </div>

        {fields.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum telefone cadastrado.</p>
        )}

        {fields.map((field, index) => (
          <div key={field.fieldId} className="grid grid-cols-12 items-start gap-x-4 gap-y-1.5">
            <div className="col-span-6 md:col-span-5">
              <Label htmlFor={`telefones.${index}.numero`} className="mb-1.5">
                Número
              </Label>
              <Input
                id={`telefones.${index}.numero`}
                placeholder="(00) 00000-0000"
                {...register(`telefones.${index}.numero` as const)}
              />
              {errors.telefones?.[index]?.numero && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.telefones[index]?.numero?.message}
                </p>
              )}
            </div>

            <div className="col-span-5 md:col-span-6">
              <Label htmlFor={`telefones.${index}.tipo`} className="mb-1.5">
                Tipo
              </Label>
              <Input
                id={`telefones.${index}.tipo`}
                placeholder="Celular, fixo..."
                {...register(`telefones.${index}.tipo` as const)}
              />
              {errors.telefones?.[index]?.tipo && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.telefones[index]?.tipo?.message}
                </p>
              )}
            </div>

            {!readOnly && (
              <div className="col-span-1 flex items-end justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remover telefone"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="text-destructive" />
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
