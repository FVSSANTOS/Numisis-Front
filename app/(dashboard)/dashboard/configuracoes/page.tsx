import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Configurações</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie as preferências da sua conta
        </p>
      </div>

      <div className="max-w-lg space-y-6 rounded-xl border bg-card p-5 shadow-sm">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Nome
          </label>
          <Input id="name" placeholder="Seu nome" defaultValue="Usuário demo" />
        </div>

        <div className="space-y-2">
          <label htmlFor="settings-email" className="text-sm font-medium">
            E-mail
          </label>
          <Input
            id="settings-email"
            type="email"
            placeholder="seu@email.com"
            defaultValue="demo@numisis.com"
          />
        </div>

        <Button>Salvar alterações</Button>
      </div>
    </div>
  )
}
