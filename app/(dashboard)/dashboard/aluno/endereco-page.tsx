'use client'

import { useRef, useState } from "react"
import { useFormContext } from "react-hook-form"
import { Loader2 } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fetchAddressByCep } from "@/lib/viacep"
import type { AlunoFormValues } from "./aluno-form"

function formatCep(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8)
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits
}

export default function Endereco({ mode }: { mode: "create" | "edit" }) {
  const [isSearchingCep, setIsSearchingCep] = useState(false)
  const [cepError, setCepError] = useState<string | null>(null)
  const lastRequestedCep = useRef<string | null>(null)

  const {
    register,
    setValue,
    setFocus,
    formState: { errors },
  } = useFormContext<AlunoFormValues>()

  const cepField = register("cep")

  const handleCepBlur = async (event: React.FocusEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, "")
    if (digits.length !== 8) return

    lastRequestedCep.current = digits
    setIsSearchingCep(true)
    setCepError(null)

    try {
      const address = await fetchAddressByCep(digits)
      if (lastRequestedCep.current !== digits) return

      setValue("rua", address.logradouro, { shouldValidate: true })
      setValue("bairro", address.bairro, { shouldValidate: true })
      setValue("cidade", address.localidade, { shouldValidate: true })
      setFocus("numero")
    } catch (error) {
      if (lastRequestedCep.current !== digits) return
      setCepError(error instanceof Error ? error.message : "Erro ao buscar CEP")
    } finally {
      if (lastRequestedCep.current === digits) setIsSearchingCep(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {mode === "edit" && (
        <p className="rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground">
          A API não retorna o endereço atual ao buscar um aluno — preencha os campos
          abaixo apenas se quiser cadastrar ou substituir o endereço.
        </p>
      )}

      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        <div className="col-span-12 md:col-span-4">
          <Label htmlFor="cep" className="mb-1.5">
            CEP
          </Label>
          <div className="relative">
            <Input
              id="cep"
              placeholder="00000-000"
              maxLength={9}
              disabled={isSearchingCep}
              {...cepField}
              onChange={(event) => {
                event.target.value = formatCep(event.target.value)
                cepField.onChange(event)
              }}
              onBlur={(event) => {
                cepField.onBlur(event)
                handleCepBlur(event)
              }}
            />
            {isSearchingCep && (
              <Loader2 className="absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}
          </div>
          {(errors.cep || cepError) && (
            <p className="mt-1 text-xs text-destructive">
              {errors.cep?.message ?? cepError}
            </p>
          )}
        </div>

        <div className="col-span-12 md:col-span-8">
          <Label htmlFor="rua" className="mb-1.5">
            Rua
          </Label>
          <Input id="rua" placeholder="Rua" {...register("rua")} />
          {errors.rua && (
            <p className="mt-1 text-xs text-destructive">{errors.rua.message}</p>
          )}
        </div>

        <div className="col-span-6 md:col-span-3">
          <Label htmlFor="numero" className="mb-1.5">
            Número
          </Label>
          <Input id="numero" placeholder="Número" {...register("numero")} />
          {errors.numero && (
            <p className="mt-1 text-xs text-destructive">{errors.numero.message}</p>
          )}
        </div>

        <div className="col-span-6 md:col-span-5">
          <Label htmlFor="bairro" className="mb-1.5">
            Bairro
          </Label>
          <Input id="bairro" placeholder="Bairro" {...register("bairro")} />
          {errors.bairro && (
            <p className="mt-1 text-xs text-destructive">{errors.bairro.message}</p>
          )}
        </div>

        <div className="col-span-12 md:col-span-4">
          <Label htmlFor="cidade" className="mb-1.5">
            Cidade
          </Label>
          <Input id="cidade" placeholder="Cidade" {...register("cidade")} />
          {errors.cidade && (
            <p className="mt-1 text-xs text-destructive">{errors.cidade.message}</p>
          )}
        </div>

        <div className="col-span-12">
          <Label htmlFor="complemento" className="mb-1.5">
            Complemento
          </Label>
          <Input id="complemento" placeholder="Complemento" {...register("complemento")} />
        </div>
      </div>
    </div>
  )
}
