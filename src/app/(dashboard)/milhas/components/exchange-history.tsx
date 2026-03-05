"use client"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { History } from "lucide-react"
import { useColaborador } from "@/hooks/use-supabase"
import { supabase } from "@/lib/supabase"
import { useState, useEffect } from "react"

const STATUS_MAP: Record<string, { label: string; className: string }> = {
    PENDENTE: { label: 'Pendente', className: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400' },
    APROVADA: { label: 'Aprovada', className: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' },
    REPROVADA: { label: 'Reprovada', className: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400' },
}

export function ExchangeHistory() {
    const { colaboradorId } = useColaborador()
    const [exchanges, setExchanges] = useState<any[]>([])

    useEffect(() => {
        async function fetch() {
            const { data } = await supabase
                .from('milhas_trocas')
                .select('*')
                .eq('colaborador_id', colaboradorId)
                .order('data_troca', { ascending: false })
                .limit(10)
            if (data) setExchanges(data)
        }
        if (colaboradorId) fetch()
    }, [colaboradorId])

    return (
        <Card className="border-none shadow-sm bg-white dark:bg-[#0F172A] rounded-2xl h-full">
            <CardHeader className="pb-2">
                <CardTitle className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <History className="h-4 w-4 text-primary" />
                    Histórico de Pedidos de Troca
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <Table>
                    <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="h-8 text-[10px] uppercase font-bold pl-6">Item / Data</TableHead>
                            <TableHead className="h-8 text-[10px] uppercase font-bold text-center">Status</TableHead>
                            <TableHead className="h-8 text-[10px] uppercase font-bold text-right pr-6">Milhas</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {exchanges.length > 0 ? exchanges.map((item) => {
                            const status = STATUS_MAP[item.status] || { label: item.status, className: '' }
                            return (
                                <TableRow key={item.id} className="hover:bg-slate-50/50 border-slate-100 dark:border-slate-800">
                                    <TableCell className="pl-6 py-3">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-xs">{item.item_nome}</span>
                                            <span className="text-[9px] text-slate-400">{new Date(item.data_troca).toLocaleDateString('pt-BR')}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant="outline" className={`text-[9px] font-bold border-0 ${status.className}`}>
                                            {status.label}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className={`text-right font-bold text-xs pr-6 ${item.status === 'REPROVADA' ? 'text-slate-400 line-through' : 'text-red-500'}`}>
                                        -{new Intl.NumberFormat('pt-BR').format(item.milhas_gastas)}
                                    </TableCell>
                                </TableRow>
                            )
                        }) : (
                            <TableRow><TableCell colSpan={3} className="text-center text-xs text-slate-400 italic py-8">Nenhuma troca registrada</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
