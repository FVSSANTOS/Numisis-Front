'use client'

import { useFormContext, useWatch } from "react-hook-form"

import { atributosDoCampo, CampoLabel, ErroCampo } from "@/components/form/campos"
import { Input } from "@/components/ui/input"
import { comMascara, mascaraCpf } from "@/lib/mascaras"
import { Textarea } from "@/components/ui/textarea"
import { type AlunoFormValues, ehMenorDeIdade } from "./aluno-form"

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

export default function DadosPessoais({ readOnly = false }: { readOnly?: boolean }) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<AlunoFormValues>()
  // Nome da mãe e do pai só são obrigatórios para menores de idade.
  const menor = ehMenorDeIdade(useWatch({ control, name: "idade" }))
  const obrigatorio = (name: DadosField) =>
    !readOnly && (menor || (name !== "nomeMae" && name !== "nomePai"))

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-5">
      {fields.map(({ name, label, span, type }) => (
        <div key={name} className={span}>
          <CampoLabel htmlFor={name} obrigatorio={obrigatorio(name)}>
            {label}
          </CampoLabel>
          <Input
            id={name}
            type={type ?? "text"}
            placeholder={name === "cpf" ? "000.000.000-00" : label}
            {...(name === "cpf" ? comMascara(register(name), mascaraCpf) : register(name, name === "idade" ? { deps: ["nomeMae", "nomePai"] } : undefined))}
            inputMode={name === "cpf" ? "numeric" : undefined}
            {...atributosDoCampo(name, errors[name], obrigatorio(name))}
          />
          <ErroCampo id={name} mensagem={errors[name]?.message} />
        </div>
      ))}
      <div className="col-span-12">
        <CampoLabel htmlFor="condicaoEspecial" obrigatorio={!readOnly}>Condição Especial</CampoLabel>
        <Textarea
          id="condicaoEspecial"
          placeholder="Descreva condições especiais ou escreva Nenhuma"
          {...register("condicaoEspecial")}
            {...atributosDoCampo("condicaoEspecial", errors.condicaoEspecial, !readOnly)}
        />
        <ErroCampo id="condicaoEspecial" mensagem={errors.condicaoEspecial?.message} />
      </div>
      <div className="col-span-12">
        <CampoLabel htmlFor="alergia" obrigatorio={!readOnly}>Alergia</CampoLabel>
        <Textarea id="alergia" placeholder="Descreva alergias ou escreva Nenhuma" {...register("alergia")}
            {...atributosDoCampo("alergia", errors.alergia, !readOnly)} />
        <ErroCampo id="alergia" mensagem={errors.alergia?.message} />
      </div>
    </div>
  )
}
