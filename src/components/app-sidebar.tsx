"use client"

import * as React from "react"
import {
    LayoutDashboard,
    User,
    TrendingUp,
    Wallet,
    AlertTriangle,
    Ticket,
    ClipboardList,
} from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    SidebarFooter,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { useColaborador } from "@/hooks/use-supabase"

const navItems = [
    { title: "Início", url: "/", icon: LayoutDashboard },
    { title: "Perfil", url: "/profile", icon: User },
    { title: "Performance", url: "/performance", icon: TrendingUp },
    { title: "Carteira PIPJ", url: "/wallet", icon: Wallet },
    { title: "Minhas Milhas", url: "/milhas", icon: Ticket },
    { title: "Punições", url: "/punishments", icon: AlertTriangle },
    { title: "Gestão de Pontos", url: "/points-management", icon: ClipboardList },
    { title: "Gestão de Milhas", url: "/miles-management", icon: Ticket },
    { title: "Gestão de Usuários", url: "/users-management", icon: User },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname()
    const { colaborador } = useColaborador()

    const user = {
        name: colaborador?.nome || "Carregando...",
        role: colaborador?.cargo_atual || "",
        initials: colaborador?.nome ? colaborador.nome.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : "..."
    }

    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/">
                                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <span className="font-bold text-lg font-display">P</span>
                                </div>
                                <div className="flex flex-col gap-0.5 leading-none">
                                    <span className="font-semibold font-display">Produtiva Júnior</span>
                                    <span className="text-xs text-muted-foreground">v2.0 Portal</span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={pathname === item.url}
                                        tooltip={item.title}
                                    >
                                        <Link href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <div className="p-1">
                    <div className="flex items-center gap-3 p-2 rounded-xl bg-sidebar-accent/50 border border-sidebar-border/50 hover:bg-sidebar-accent transition-colors cursor-pointer group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:border-none">
                        <Avatar className="h-9 w-9 rounded-lg border border-sidebar-border group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8">
                            <AvatarImage src="/placeholder-user.jpg" />
                            <AvatarFallback className="bg-primary/10 text-primary font-bold">{user.initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col text-sm truncate group-data-[collapsible=icon]:hidden">
                            <span className="font-semibold text-sidebar-foreground">{user.name}</span>
                            <span className="text-xs text-muted-foreground">{user.role}</span>
                        </div>
                    </div>
                </div>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
