'use client'

import { useRef, useState } from "react"
import { useFormContext } from "react-hook-form"
import { Loader2 } from "lucide-react"

import { atributosDoCampo, CampoLabel, ErroCampo } from "@/components/form/campos"
import { Input } from "@/components/ui/input"
import { fetchAddressByCep } from "@/lib/viacep"
import type { ProfessorFormValues } from "./professor-form"

function formatCep(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8)
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits
}

export default function Endereco({ readOnly = false }: { readOnly?: boolean }) {
  const [isSearchingCep, setIsSearchingCep] = useState(false)
  const [cepError, setCepError] = useState<string | null>(null)
  const lastRequestedCep = useRef<string | null>(null)

  const {
    register,
    setValue,
    setFocus,
    formState: { errors },
  } = useFormContext<ProfessorFormValues>()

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
      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        <div className="col-span-12 md:col-span-4">
          <CampoLabel htmlFor="cep" obrigatorio={!readOnly}>CEP</CampoLabel>
          <div className="relative">
            <Input
              id="cep"
              placeholder="00000-000"
              maxLength={9}
              disabled={isSearchingCep}
              {...cepField}
              {...atributosDoCampo("cep", errors.cep, !readOnly)}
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
          <ErroCampo id="cep" mensagem={errors.cep?.message ?? cepError ?? undefined} />
        </div>

        <div className="col-span-12 md:col-span-8">
          <CampoLabel htmlFor="rua" obrigatorio={!readOnly}>Rua</CampoLabel>
          <Input id="rua" placeholder="Rua" {...register("rua")}
            {...atributosDoCampo("rua", errors.rua, !readOnly)} />
          <ErroCampo id="rua" mensagem={errors.rua?.message} />
        </div>

        <div className="col-span-6 md:col-span-3">
          <CampoLabel htmlFor="numero" obrigatorio={!readOnly}>Número</CampoLabel>
          <Input id="numero" placeholder="Número" {...register("numero")}
            {...atributosDoCampo("numero", errors.numero, !readOnly)} />
          <ErroCampo id="numero" mensagem={errors.numero?.message} />
        </div>

        <div className="col-span-6 md:col-span-5">
          <CampoLabel htmlFor="bairro" obrigatorio={!readOnly}>Bairro</CampoLabel>
          <Input id="bairro" placeholder="Bairro" {...register("bairro")}
            {...atributosDoCampo("bairro", errors.bairro, !readOnly)} />
          <ErroCampo id="bairro" mensagem={errors.bairro?.message} />
        </div>

        <div className="col-span-12 md:col-span-4">
          <CampoLabel htmlFor="cidade" obrigatorio={!readOnly}>Cidade</CampoLabel>
          <Input id="cidade" placeholder="Cidade" {...register("cidade")}
            {...atributosDoCampo("cidade", errors.cidade, !readOnly)} />
          <ErroCampo id="cidade" mensagem={errors.cidade?.message} />
        </div>

        <div className="col-span-12">
          <CampoLabel htmlFor="complemento" obrigatorio={!readOnly}>Complemento</CampoLabel>
          <Input
            id="complemento"
            placeholder="Sem complemento? Escreva Nenhum"
            {...register("complemento")}
            {...atributosDoCampo("complemento", errors.complemento, !readOnly)}
          />
          <ErroCampo id="complemento" mensagem={errors.complemento?.message} />
        </div>
      </div>
    </div>
  )
}
