import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react"

const stats = [
  {
    title: "Saldo total",
    value: "R$ 12.450,00",
    change: "+12,5%",
    trend: "up" as const,
  },
  {
    title: "Receitas do mês",
    value: "R$ 8.320,00",
    change: "+8,2%",
    trend: "up" as const,
  },
  {
    title: "Despesas do mês",
    value: "R$ 3.870,00",
    change: "-4,1%",
    trend: "down" as const,
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Visão geral das suas finanças
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.title}</p>
              <Wallet className="size-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-2xl font-semibold">{stat.value}</p>
            <div className="mt-2 flex items-center gap-1 text-xs">
              {stat.trend === "up" ? (
                <ArrowUpRight className="size-3.5 text-emerald-600" />
              ) : (
                <ArrowDownRight className="size-3.5 text-red-500" />
              )}
              <span
                className={
                  stat.trend === "up" ? "text-emerald-600" : "text-red-500"
                }
              >
                {stat.change}
              </span>
              <span className="text-muted-foreground">vs. mês anterior</span>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-medium">Atividade recente</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Suas transações e movimentações aparecerão aqui em breve.
        </p>
      </div>
    </div>
  )
}
