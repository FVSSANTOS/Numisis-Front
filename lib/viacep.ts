export interface CepAddress {
  cep: string
  logradouro: string
  bairro: string
  localidade: string
  uf: string
}

interface ViaCepResponse {
  cep: string
  logradouro: string
  bairro: string
  localidade: string
  uf: string
  erro?: boolean
}

export async function fetchAddressByCep(cep: string): Promise<CepAddress> {
  const digits = cep.replace(/\D/g, "")

  if (digits.length !== 8) {
    throw new Error("CEP deve conter 8 dígitos")
  }

  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`)

  if (!response.ok) {
    throw new Error("Não foi possível consultar o CEP")
  }

  const data: ViaCepResponse = await response.json()

  if (data.erro) {
    throw new Error("CEP não encontrado")
  }

  return {
    cep: data.cep,
    logradouro: data.logradouro,
    bairro: data.bairro,
    localidade: data.localidade,
    uf: data.uf,
  }
}
