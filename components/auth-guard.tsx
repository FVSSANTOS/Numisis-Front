"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { getToken } from "@/lib/session"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  // Precisa começar igual no servidor e no cliente (nenhum dos dois pode ler
  // localStorage durante o render sem quebrar a hidratação) — por isso "checking"
  // sempre primeiro, e o token só é lido dentro do efeito, depois de montar.
  const [status, setStatus] = useState<"checking" | "authorized">("checking")

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login")
      return
    }
    // Sincroniza com localStorage, que só existe no cliente — não dá pra calcular isso no render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus("authorized")
  }, [router])

  if (status === "checking") {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return <>{children}</>
}
