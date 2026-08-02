'use client'

import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const schema = z.object({
  nome: z.string().min(1, { message: "Nome é obrigatório" }),
  cpf: z.string().min(1, { message: "CPF é obrigatório" }),
  idade: z.string().min(1, { message: "Idade é obrigatório" }),
  nomeMae: z.string().min(1, { message: "Nome da Mãe é obrigatório" }),
  nomePai: z.string().min(1, { message: "Nome do Pai é obrigatório" }),
  alergia: z.string().min(1, { message: "Alergia é obrigatório" }),
})

type FormValues = z.infer<typeof schema>

const fields: {
  name: keyof FormValues
  label: string
  span: string
}[] = [
  { name: "nome", label: "Nome", span: "col-span-12 md:col-span-6" },
  { name: "cpf", label: "CPF", span: "col-span-6 md:col-span-3" },
  { name: "idade", label: "Idade", span: "col-span-6 md:col-span-3" },
  { name: "nomeMae", label: "Nome da Mãe", span: "col-span-12 md:col-span-6" },
  { name: "nomePai", label: "Nome do Pai", span: "col-span-12 md:col-span-6" },
]

export default function DadosPessoais() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nome: "",
      cpf: "",
      idade: "",
      nomeMae: "",
      nomePai: "",
      alergia: "",
    },
  })

  const onSubmit = (payload: FormValues) => {
    console.log(payload)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="grid grid-cols-12 gap-x-4 gap-y-5">
        {fields.map(({ name, label, span }) => (
          <div key={name} className={span}>
            <Label htmlFor={name} className="mb-1.5">
              {label}
            </Label>
            <Input id={name} type="text" placeholder={label} {...register(name)} />
            {errors[name] && (
              <p className="mt-1 text-xs text-destructive">{errors[name]?.message}</p>
            )}
          </div>
        ))}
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
      <div className="flex justify-end border-t pt-4">
        <Button type="submit">Salvar</Button>
      </div>
    </form>
  )
}
