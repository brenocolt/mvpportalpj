"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Wallet, Plane, Calendar, ArrowRight, TrendingUp } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import { useColaborador } from "@/hooks/use-supabase"
import { supabase } from "@/lib/supabase"
import { useState, useEffect } from "react"

export function WelcomeHeader() {
    const { colaborador, loading } = useColaborador()

    const today = new Date()
    const dateStr = today.toLocaleDateString('pt-BR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    })

    if (loading) return (
        <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl mb-6">
            <CardContent className="p-6"><div className="h-20 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-xl" /></CardContent>
        </Card>
    )

    const initials = colaborador?.nome
        ? colaborador.nome.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
        : '?'

    return (
        <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl mb-6">
            <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
                <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border-4 border-slate-50 dark:border-slate-900 shadow-sm overflow-hidden">
                    <Avatar className="h-full w-full">
                        <AvatarImage src={colaborador?.foto || ""} />
                        <AvatarFallback className="text-2xl font-bold text-slate-400">{initials}</AvatarFallback>
                    </Avatar>
                </div>
                <div className="text-center md:text-left">
                    <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                        Bem-vindo de volta, {colaborador?.nome?.split(' ')[0] || 'Colaborador'}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1 capitalize">
                        {dateStr}
                    </p>
                </div>
            </CardContent>
        </Card>
    )
}

export function MetricCards() {
    const { colaborador, loading, colaboradorId } = useColaborador()
    const [milhasSaldo, setMilhasSaldo] = useState<any>(null)

    useEffect(() => {
        async function fetch() {
            const { data } = await supabase
                .from('milhas_saldo')
                .select('saldo_disponivel')
                .eq('colaborador_id', colaboradorId)
                .single()
            if (data) setMilhasSaldo(data)
        }
        if (colaboradorId) fetch()
    }, [colaboradorId])

    if (loading) return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {[...Array(3)].map((_, i) => <Card key={i} className="h-32 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-2xl border-none" />)}
        </div>
    )

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Punição */}
            <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl p-6 relative overflow-hidden group hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded-xl bg-orange-50 dark:bg-orange-900/10 flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform duration-300">
                        <AlertTriangle className="h-6 w-6" />
                    </div>
                    <Badge variant="secondary" className="bg-orange-50 text-orange-600 hover:bg-orange-100 border-none">
                        {(colaborador?.pontos_negativos || 0) > 0 ? 'Atenção' : 'OK'}
                    </Badge>
                </div>
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pontuação de Punição</span>
                    <div className="text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
                        {colaborador?.pontos_negativos || 0} pts
                    </div>
                </div>
            </Card>

            {/* Saldo PIPJ */}
            <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl p-6 relative overflow-hidden group hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded-xl bg-green-50 dark:bg-green-900/10 flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform duration-300">
                        <Wallet className="h-6 w-6" />
                    </div>
                    <Badge variant="secondary" className="bg-green-50 text-green-600 hover:bg-green-100 border-none">Disponível</Badge>
                </div>
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Saldo PIPJ</span>
                    <div className="text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
                        R$ {Number(colaborador?.saldo_pipj || 0).toFixed(2).replace('.', ',')}
                    </div>
                </div>
            </Card>

            {/* Milhas */}
            <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl p-6 relative overflow-hidden group hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-900/10 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform duration-300">
                        <Plane className="h-6 w-6" />
                    </div>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-600 hover:bg-blue-100 border-none">Acumulado</Badge>
                </div>
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Milhas Acumuladas</span>
                    <div className="text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
                        {new Intl.NumberFormat('pt-BR').format(milhasSaldo?.saldo_disponivel || 0)} mi
                    </div>
                </div>
            </Card>
        </div>
    )
}

export function RecentActivity() {
    const { colaboradorId } = useColaborador()
    const [activities, setActivities] = useState<any[]>([])

    useEffect(() => {
        async function fetchActivities() {
            if (!colaboradorId) return

            // Fetch recent transactions and citações combined
            const [txRes, citRes, trocasRes, saquesRes, remocoesRes] = await Promise.all([
                supabase.from('transacoes_pipj').select('*').eq('colaborador_id', colaboradorId).order('data', { ascending: false }).limit(3),
                supabase.from('citacoes').select('*').eq('colaborador_id', colaboradorId).order('data', { ascending: false }).limit(3),
                supabase.from('milhas_trocas').select('*').eq('colaborador_id', colaboradorId).order('data_troca', { ascending: false }).limit(3),
                supabase.from('solicitacoes_saque').select('*').eq('colaborador_id', colaboradorId).order('data_solicitacao', { ascending: false }).limit(3),
                supabase.from('solicitacoes_remocao').select('*').eq('colaborador_id', colaboradorId).order('created_at', { ascending: false }).limit(3),
            ])

            const items: any[] = []

            if (txRes.data) txRes.data.forEach(t => items.push({
                type: 'pipj',
                label: `${t.tipo === 'ENTRADA' ? 'Crédito' : 'Resgate'} PIPJ - R$ ${Number(t.valor).toFixed(2).replace('.', ',')}`,
                rawDate: new Date(t.data),
                time: new Date(t.data).toLocaleDateString('pt-BR'),
                sub: 'Carteira PIPJ',
                badge: t.status,
                badgeClass: t.status === 'APROVADA' || t.status === 'CREDITADO' || t.status === 'PAGO'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                    : t.status === 'PENDENTE'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                        : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
                color: t.status === 'APROVADA' || t.status === 'CREDITADO' || t.status === 'PAGO' ? 'bg-emerald-500' : t.status === 'PENDENTE' ? 'bg-amber-500' : 'bg-rose-500'
            }))

            if (citRes.data) citRes.data.forEach(c => items.push({
                type: 'citacao',
                label: `Citação: ${c.descricao?.substring(0, 50) || 'Registro'}`,
                rawDate: new Date(c.data),
                time: new Date(c.data).toLocaleDateString('pt-BR'),
                sub: c.tipo === 'ENTRADA' ? 'Elogio' : 'Observação',
                badge: c.tipo,
                badgeClass: c.tipo === 'ENTRADA' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-orange-50 text-orange-700 border-orange-200',
                color: c.tipo === 'ENTRADA' ? 'bg-blue-500' : 'bg-orange-500'
            }))

            if (trocasRes.data) trocasRes.data.forEach(t => items.push({
                type: 'troca_milhas',
                label: `Troca de Milhas: ${t.item_nome}`,
                rawDate: new Date(t.data_troca),
                time: new Date(t.data_troca).toLocaleDateString('pt-BR'),
                sub: `${t.milhas_gastas} milhas`,
                badge: t.status,
                badgeClass: t.status === 'APROVADA'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                    : t.status === 'PENDENTE'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                        : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
                color: t.status === 'APROVADA' ? 'bg-emerald-500' : t.status === 'PENDENTE' ? 'bg-amber-500' : 'bg-rose-500'
            }))

            if (saquesRes.data) saquesRes.data.forEach(s => items.push({
                type: 'saque',
                label: s.tipo === 'adicao_milhas' ? `Adição Extra de Milhas: ${s.atividade || 'Recompensa'}` : `Saque PIPJ - R$ ${Number(s.valor || 0).toFixed(2).replace('.', ',')}`,
                rawDate: new Date(s.data_solicitacao),
                time: new Date(s.data_solicitacao).toLocaleDateString('pt-BR'),
                sub: s.tipo === 'adicao_milhas' ? `+${s.quantidade || 0} milhas` : 'Saque',
                badge: s.status,
                badgeClass: s.status === 'APROVADO' || s.status === 'PAGO'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                    : s.status === 'PENDENTE'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                        : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
                color: s.status === 'APROVADO' || s.status === 'PAGO' ? 'bg-emerald-500' : s.status === 'PENDENTE' ? 'bg-amber-500' : 'bg-rose-500'
            }))

            if (remocoesRes.data) remocoesRes.data.forEach(r => items.push({
                type: 'remocao',
                label: `Remoção Restrição: ${r.motivo.substring(0, 30)}`,
                rawDate: new Date(r.created_at),
                time: new Date(r.created_at).toLocaleDateString('pt-BR'),
                sub: 'Pontos Negativos',
                badge: r.status,
                badgeClass: r.status === 'APROVADA'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                    : r.status === 'PENDENTE'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                        : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
                color: r.status === 'APROVADA' ? 'bg-emerald-500' : r.status === 'PENDENTE' ? 'bg-amber-500' : 'bg-rose-500'
            }))

            // Sort by time descending and take latest 4
            items.sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime())
            setActivities(items.slice(0, 4))
        }

        fetchActivities()

        const channels = [
            'transacoes_pipj',
            'citacoes',
            'milhas_trocas',
            'solicitacoes_saque',
            'solicitacoes_remocao'
        ].map(table =>
            supabase.channel(`recent_activity_widget_${table}`)
                .on('postgres_changes', { event: '*', schema: 'public', table }, fetchActivities)
                .subscribe()
        )

        return () => {
            channels.forEach(channel => supabase.removeChannel(channel))
        }
    }, [colaboradorId])

    return (
        <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl h-full">
            <CardHeader className="border-b border-slate-50 dark:border-slate-800/50 pb-4">
                <CardTitle className="text-lg font-display">Atividade Recente</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                {activities.length > 0 ? (
                    <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-3 space-y-8">
                        {activities.map((a, i) => (
                            <div key={i} className="relative pl-8">
                                <div className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-white dark:border-[#0F172A] ${a.color} shadow-sm z-10`}></div>
                                <div className="flex flex-col gap-1">
                                    <span className="font-bold text-sm text-slate-900 dark:text-white">{a.label}</span>
                                    <span className="text-xs text-slate-500">{a.time} • {a.sub}</span>
                                    <Badge variant="outline" className={`w-fit mt-1 text-[9px] ${a.badgeClass}`}>{a.badge}</Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-slate-400 italic text-center py-8">Nenhuma atividade recente</p>
                )}
            </CardContent>
        </Card>
    )
}

export function QuickActions() {
    return (
        <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl">
            <CardHeader className="border-b border-slate-50 dark:border-slate-800/50 pb-4">
                <CardTitle className="text-lg font-display">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
                <Link href="/wallet" className="block">
                    <Button className="w-full justify-start gap-3 h-12 bg-primary hover:bg-primary/90 text-white font-bold shadow-md shadow-primary/20">
                        <div className="h-6 w-6 rounded bg-white/20 flex items-center justify-center">
                            <Wallet className="h-4 w-4" />
                        </div>
                        Ver Carteira PIPJ
                    </Button>
                </Link>

                <Link href="/performance" className="block">
                    <Button variant="outline" className="w-full justify-start gap-3 h-12 bg-slate-50 hover:bg-slate-100 border-slate-200 dark:bg-slate-900/50 dark:border-slate-800 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                        <div className="h-6 w-6 rounded bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500">
                            <TrendingUp className="h-4 w-4" />
                        </div>
                        Ver Relatório NPS
                    </Button>
                </Link>

                <Button variant="outline" className="w-full justify-start gap-3 h-12 bg-slate-50 hover:bg-slate-100 border-slate-200 dark:bg-slate-900/50 dark:border-slate-800 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                    <div className="h-6 w-6 rounded bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500">
                        <Calendar className="h-4 w-4" />
                    </div>
                    Agendar Férias
                </Button>
            </CardContent>
        </Card>
    )
}

export function InternalSupport() {
    return (
        <Card className="border-none shadow-sm bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl mt-6 border border-emerald-100 dark:border-emerald-900/50">
            <CardContent className="p-6">
                <h3 className="font-bold text-emerald-900 dark:text-emerald-100 mb-2">Suporte Interno</h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-300/80 mb-4">
                    Precisa de ajuda com suas credenciais ou logística?
                </p>
                <Button variant="link" className="p-0 h-auto text-emerald-600 dark:text-emerald-400 font-bold hover:no-underline flex items-center gap-1">
                    Abrir chamado <ArrowRight className="h-4 w-4" />
                </Button>
            </CardContent>
        </Card>
    )
}
