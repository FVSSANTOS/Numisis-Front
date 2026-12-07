/** Data de hoje (AAAA-MM-DD) no fuso do navegador — `toISOString` usaria UTC. */
export function hojeISO(): string {
  const hoje = new Date()
  const mes = String(hoje.getMonth() + 1).padStart(2, "0")
  const dia = String(hoje.getDate()).padStart(2, "0")
  return `${hoje.getFullYear()}-${mes}-${dia}`
}

/** "2026-12-07" → "07/12/2026", sem passar por `Date` (evita troca de dia por fuso). */
export function formatarData(iso: string): string {
  return iso.split("-").reverse().join("/")
}
