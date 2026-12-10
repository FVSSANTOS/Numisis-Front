import type { UseFormRegisterReturn } from "react-hook-form"

type Mascara = (valor: string) => string

export const formatoCpf = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/
export const formatoTelefone = /^\(\d{2}\) \d{4,5}-\d{4}$/

const somenteDigitos = (valor: string, limite: number) => valor.replace(/\D/g, "").slice(0, limite)

/** 000.000.000-00 */
export const mascaraCpf: Mascara = (valor) =>
  somenteDigitos(valor, 11)
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2")

/** (00) 0000-0000 para fixo e (00) 00000-0000 para celular. */
export const mascaraTelefone: Mascara = (valor) => {
  const digitos = somenteDigitos(valor, 11)
  if (!digitos) return ""
  if (digitos.length <= 2) return `(${digitos}`

  const numero = digitos.slice(2)
  const corte = digitos.length === 11 ? 5 : 4
  const formatado =
    numero.length > corte ? `${numero.slice(0, corte)}-${numero.slice(corte)}` : numero
  return `(${digitos.slice(0, 2)}) ${formatado}`
}

/** Aplica a máscara enquanto se digita, sem jogar o cursor para o fim do campo. */
export function comMascara(
  registro: UseFormRegisterReturn,
  mascara: Mascara
): UseFormRegisterReturn {
  return {
    ...registro,
    onChange: (event) => {
      const campo = event.target as HTMLInputElement
      const cursor = campo.selectionStart ?? campo.value.length
      const digitosAntes = campo.value.slice(0, cursor).replace(/\D/g, "").length
      const noFim = cursor === campo.value.length

      campo.value = mascara(campo.value)

      if (!noFim) {
        let posicao = 0
        for (let restantes = digitosAntes; restantes > 0 && posicao < campo.value.length; posicao++) {
          if (/\d/.test(campo.value[posicao])) restantes--
        }
        campo.setSelectionRange(posicao, posicao)
      }
      return registro.onChange(event)
    },
  }
}
