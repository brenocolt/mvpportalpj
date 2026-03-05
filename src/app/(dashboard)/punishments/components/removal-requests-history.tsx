"use client"
import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Clock, CheckCircle2, XCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useColaborador } from "@/hooks/use-supabase"

export function RemovalRequestsHistory() {
    const { colaboradorId } = useColaborador()
    const [requests, setRequests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!colaboradorId) return;

        async function fetchRequests() {
            const { data } = await supabase
                .from('solicitacoes_remocao')
                .select('*')
                .eq('colaborador_id', colaboradorId)
                .order('created_at', { ascending: false })

            if (data) setRequests(data)
            setLoading(false)
        }

        fetchRequests()

        const sub = supabase.channel('my_removal_requests')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'solicitacoes_remocao', filter: `colaborador_id=eq.${colaboradorId}` }, fetchRequests)
            .subscribe()

        return () => {
            supabase.removeChannel(sub)
        }
    }, [colaboradorId])

    if (loading) return <div className="animate-pulse h-32 bg-slate-100 dark:bg-slate-800 rounded-2xl" />

    if (requests.length === 0) return null;

    return (
        <div className="mt-8">
            <h3 className="text-lg font-bold font-display mb-4">Meus Pedidos de Remoção</h3>
            <div className="space-y-4">
                {requests.map((req) => (
                    <Card key={req.id} className={`border-l-4 shadow-sm ${req.status === 'APROVADA' ? 'border-l-emerald-500' :
                            req.status === 'REJEITADA' ? 'border-l-rose-500' :
                                'border-l-blue-500'
                        }`}>
                        <CardContent className="p-4 flex justify-between items-center bg-white dark:bg-[#0f172a]">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-slate-800 dark:text-white">
                                        {req.pontos_solicitados ? `Solicitação de Remoção (${req.pontos_solicitados} pts)` : 'Recurso de Ocorrência'}
                                    </span>
                                    {req.status === 'PENDENTE' && <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-blue-600 bg-blue-50 dark:bg-blue-500/10 px-2 py-0.5 rounded"><Clock className="h-3 w-3" /> Em Análise</span>}
                                    {req.status === 'APROVADA' && <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded"><CheckCircle2 className="h-3 w-3" /> Aprovada</span>}
                                    {req.status === 'REJEITADA' && <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-rose-600 bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 rounded"><XCircle className="h-3 w-3" /> Recusada</span>}
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 capitalize-first">{req.motivo}</p>
                                <div className="flex gap-4 items-center">
                                    <p className="text-xs text-slate-400 mt-2 font-mono">
                                        {new Date(req.created_at).toLocaleDateString('pt-BR')}
                                    </p>
                                    {req.comprovante_url && (
                                        <a href={req.comprovante_url} target="_blank" rel="noreferrer" className="text-[10px] text-blue-500 hover:underline mt-2 inline-block">
                                            Ver Comprovante
                                        </a>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
