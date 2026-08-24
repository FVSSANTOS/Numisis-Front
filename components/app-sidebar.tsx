"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Settings,
  Coins,
  Users,
  BookOpen,
  BookMarked,
  GraduationCap,
  ClipboardCheck,
  CalendarDays,
  BookUser,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { getSessionUser } from "@/lib/session"
import { logout } from "@/services/authService"
import type { Role } from "@/types/usuario"

// Sem `roles` = visível pra qualquer role autenticada. Espelha exatamente o que
// cada role consegue acessar no SecurityConfig do backend — se a permissão
// mudar lá, ajuste aqui também.
const menuItems: { title: string; href: string; icon: typeof LayoutDashboard; roles?: Role[] }[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Alunos",
    href: "/dashboard/aluno",
    icon: Users,
    // PROFESSOR não tem mais nenhum acesso a /api/alunos/** (nem listar, nem /me).
    roles: ["ADMIN", "ALUNO"],
  },
  {
    title: "Professores",
    href: "/dashboard/professor",
    icon: GraduationCap,
    // ALUNO não tem acesso a /api/professores/** (nem /me, que é PROFESSOR only).
    roles: ["ADMIN", "PROFESSOR"],
  },
  {
    title: "Disciplinas",
    href: "/dashboard/disciplina",
    icon: BookMarked,
    roles: ["ADMIN"],
  },
  {
    title: "Cursos",
    href: "/dashboard/curso",
    icon: BookOpen,
    roles: ["ADMIN"],
  },
  {
    title: "Matrículas",
    href: "/dashboard/matricula",
    icon: ClipboardCheck,
    roles: ["ADMIN"],
  },
  {
    title: "Turmas",
    href: "/dashboard/turma",
    icon: CalendarDays,
    // Todo mundo tem pelo menos GET /api/turmas/me (ALUNO só lista, não abre detalhe).
    roles: ["ADMIN", "PROFESSOR", "ALUNO"],
  },
  {
    title: "Configurações",
    href: "/dashboard/configuracoes",
    icon: Settings,
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const session = getSessionUser()
  const visibleItems = menuItems.filter(
    (item) => !item.roles || (session && item.roles.includes(session.role))
  )

  return (
    <Sidebar collapsible="icon" variant="floating">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Coins className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Numisis</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  Escola de música
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    render={<Link href={item.href} />}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={() => logout()} render={<Link href="/login" />}>
              <span className="text-xs text-sidebar-foreground/70">Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
