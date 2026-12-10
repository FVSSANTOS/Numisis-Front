'use client'

import { useFieldArray, useFormContext } from "react-hook-form"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { atributosDoCampo, CampoLabel, ErroCampo } from "@/components/form/campos"
import { Input } from "@/components/ui/input"
import { comMascara, mascaraTelefone } from "@/lib/mascaras"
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
          <CampoLabel htmlFor="email" obrigatorio={!readOnly}>E-mail</CampoLabel>
          <Input id="email" type="email" placeholder="E-mail" {...register("email")}
            {...atributosDoCampo("email", errors.email, !readOnly)} />
          <ErroCampo id="email" mensagem={errors.email?.message} />
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            Telefones
            {!readOnly && (
              <span aria-hidden="true" className="ml-0.5 text-destructive">
                *
              </span>
            )}
          </h3>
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
        <ErroCampo
          id="telefones"
          mensagem={errors.telefones?.message ?? errors.telefones?.root?.message}
        />

        {fields.map((field, index) => (
          <div key={field.fieldId} className="grid grid-cols-12 items-start gap-x-4 gap-y-1.5">
            <div className="col-span-6 md:col-span-5">
              <CampoLabel htmlFor={`telefones.${index}.numero`} obrigatorio={!readOnly}>
                Número
              </CampoLabel>
              <Input
                id={`telefones.${index}.numero`}
                placeholder="(00) 00000-0000"
                type="tel"
                inputMode="numeric"
                {...comMascara(register(`telefones.${index}.numero` as const), mascaraTelefone)}
                {...atributosDoCampo(
                  `telefones.${index}.numero`,
                  errors.telefones?.[index]?.numero,
                  !readOnly
                )}
              />
              <ErroCampo
                id={`telefones.${index}.numero`}
                mensagem={errors.telefones?.[index]?.numero?.message}
              />
            </div>

            <div className="col-span-5 md:col-span-6">
              <CampoLabel htmlFor={`telefones.${index}.tipo`} obrigatorio={!readOnly}>
                Tipo
              </CampoLabel>
              <Input
                id={`telefones.${index}.tipo`}
                placeholder="Celular, fixo..."
                {...register(`telefones.${index}.tipo` as const)}
                {...atributosDoCampo(
                  `telefones.${index}.tipo`,
                  errors.telefones?.[index]?.tipo,
                  !readOnly
                )}
              />
              <ErroCampo
                id={`telefones.${index}.tipo`}
                mensagem={errors.telefones?.[index]?.tipo?.message}
              />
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
