"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { getToken } from "@/lib/session"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [hasToken] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!hasToken) router.replace("/login")
  }, [hasToken, router])

  if (!hasToken) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return <>{children}</>
}
