"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { ArrowDownLeft, ArrowUpRight, AlertTriangle } from "lucide-react"
import { useColaborador } from "@/hooks/use-supabase"
import { supabase } from "@/lib/supabase"
import { useState, useEffect } from "react"

const STATUS_MAP: Record<string, { label: string; className: string }> = {
    CREDITADO: { label: 'Creditado', className: 'bg-green-50 text-green-700 border-green-200' },
    APROVADO: { label: 'Aprovado', className: 'bg-blue-50 text-blue-700 border-blue-200' },
    PENDENTE: { label: 'Pendente', className: 'bg-amber-50 text-amber-700 border-amber-200' },
    PROCESSANDO: { label: 'Processando', className: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    PAGO: { label: 'Pago', className: 'bg-green-50 text-green-700 border-green-200' },
    REJEITADO: { label: 'Rejeitado', className: 'bg-red-50 text-red-700 border-red-200' },
}

export function TransactionHistory() {
    const { colaboradorId } = useColaborador()
    const [transactions, setTransactions] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetch() {
            const { data } = await supabase
                .from('transacoes_pipj')
                .select('*')
                .eq('colaborador_id', colaboradorId)
                .order('data', { ascending: false })
            if (data) setTransactions(data)
            setLoading(false)
        }
        fetch()
    }, [colaboradorId])

    return (
        <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl">
            <CardHeader className="border-b border-slate-50 dark:border-slate-800/50 pb-4">
                <CardTitle className="text-lg font-display">Histórico de Entradas</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <Table>
                    <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
                        <TableRow className="hover:bg-transparent border-b-slate-100 dark:border-b-slate-800">
                            <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-9 pl-6">Período</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-9">Semestre</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-9">Cargo</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-9 text-center">Tipo</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-9 text-right">Valor</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-9 text-right pr-6">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.length > 0 ? transactions.map((t) => {
                            const isEntry = t.tipo === 'ENTRADA'
                            const status = STATUS_MAP[t.status] || { label: t.status, className: '' }
                            return (
                                <TableRow key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 border-b-slate-100 dark:border-b-slate-800">
                                    <TableCell className="pl-6">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${isEntry ? 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-500 dark:bg-red-900/20 dark:text-red-400'}`}>
                                                {isEntry ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-xs">{t.periodo || t.descricao_resgate || (isEntry ? 'Crédito' : 'Resgate')}</span>
                                                <span className="text-[9px] text-slate-400">{new Date(t.data).toLocaleDateString('pt-BR')}</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs">{t.semestre || '—'}</TableCell>
                                    <TableCell className="text-xs">{t.cargo_no_periodo || '—'}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant="outline" className={`text-[9px] font-bold ${isEntry ? 'border-green-200 text-green-700 bg-green-50' : 'border-red-200 text-red-600 bg-red-50'}`}>
                                            {isEntry ? 'Entrada' : 'Saída'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className={`text-right font-bold text-xs ${isEntry ? 'text-green-600' : 'text-red-500'}`}>
                                        {isEntry ? '+' : '-'} R$ {Number(t.valor).toFixed(2).replace('.', ',')}
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <Badge variant="outline" className={`text-[9px] font-bold ${status.className}`}>{status.label}</Badge>
                                    </TableCell>
                                </TableRow>
                            )
                        }) : (
                            <TableRow><TableCell colSpan={6} className="text-center text-xs text-slate-400 italic py-8">Nenhuma transação registrada</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

export function PunishmentAlert() {
    const { colaborador, loading } = useColaborador()

    if (loading || !colaborador || colaborador.pontos_negativos === 0) return null

    return (
        <Card className="border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-900/5 border-none rounded-2xl shadow-sm">
            <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-full text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                    <span className="font-bold text-sm text-red-900 dark:text-white">Atenção: Pontos Negativos Ativos</span>
                    <p className="text-xs text-red-700 dark:text-red-300/80 mt-0.5">
                        Você possui <strong>{colaborador.pontos_negativos} ponto(s)</strong> negativo(s). Acesse a aba de Punições para mais detalhes.
                    </p>
                </div>
            </CardContent>
        </Card>
    )
}
