'use client'

import { useState } from "react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import DadosPessoais from "./aluno-page"

const tabs = [
  { id: "dados", label: "Dados Pessoais" },
  { id: "endereco", label: "Endereço" },
  { id: "contato", label: "Contato" },
  { id: "documentos", label: "Documentos" },
] as const

type TabId = (typeof tabs)[number]["id"]

const pages: Partial<Record<TabId, React.ReactNode>> = {
  dados: <DadosPessoais />,
}

export default function AlunoPage() {
  const [activeTab, setActiveTab] = useState<TabId>("dados")

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex border-b">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "cursor-pointer border-b-2 px-6 py-3 text-sm font-medium transition-colors",
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <CardContent className="py-6">
        {pages[activeTab] ?? (
          <p className="text-sm text-muted-foreground">Conteúdo em breve.</p>
        )}
      </CardContent>
    </Card>
  )
}
