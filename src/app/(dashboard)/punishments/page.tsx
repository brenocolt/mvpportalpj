"use client"

import { Card, CardContent } from "@/components/ui/card"
import { AlertTriangle, Info, FileText } from "lucide-react"
import { useColaborador, useSupabaseQuery } from "@/hooks/use-supabase"
import { RequestRemovalDialog } from "./components/request-removal-dialog"
import { RemovalRequestsHistory } from "./components/removal-requests-history"

export default function PunishmentsPage() {
    const { colaborador, loading, colaboradorId } = useColaborador()
    const { data: ocorrencias, loading: loadingOc } = useSupabaseQuery<any>('ocorrencias', {
        column: 'colaborador_id',
        value: colaboradorId,
        orderBy: 'data',
        ascending: false,
    })

    const pontos = colaborador?.pontos_negativos || 0
    const percentual = Math.min((pontos / 10) * 100, 100)

    if (loading) return <div className="animate-pulse h-64 bg-slate-100 dark:bg-slate-800 rounded-2xl" />

    return (
        <div className="space-y-6">
            <div className="flex items-center text-sm text-muted-foreground mb-2">
                <span>Dashboard</span>
                <span className="mx-2">›</span>
                <span className="font-semibold text-primary dark:text-white">Gestão de Punições</span>
            </div>

            <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 p-6 rounded-2xl flex items-start gap-4">
                <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-full text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-red-900 dark:text-white">Status da Disciplina</h2>
                    <p className="text-red-700 dark:text-red-200/80 mt-1 max-w-3xl">
                        A Produtiva Júnior valoriza a conduta e a postura profissional. O acúmulo de pontos negativos pode resultar em desligamento ou perda de benefícios.
                        Você possui <strong>{pontos} ponto(s)</strong> ativo(s). O limite é 10.
                    </p>
                    <div className="w-full bg-red-200 dark:bg-red-900/30 h-3 rounded-full mt-4 overflow-hidden">
                        <div className="bg-red-600 h-full rounded-full transition-all duration-500" style={{ width: `${percentual}%` }}></div>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-red-800 dark:text-red-300 mt-1">
                        <span>{pontos} Pontos</span>
                        <span>10 Pontos (Limite)</span>
                    </div>
                </div>
            </div>

            <RemovalRequestsHistory />

            <div className="flex items-center justify-between mt-8 mb-4">
                <h3 className="text-lg font-bold font-display">Histórico de Ocorrências</h3>
                <RequestRemovalDialog />
            </div>

            <div className="space-y-4">
                {ocorrencias.length > 0 ? ocorrencias.map((o: any) => (
                    <Card key={o.id} className="border-l-4 border-l-red-500 shadow-sm">
                        <CardContent className="p-4 flex justify-between items-center">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-slate-800 dark:text-white">{o.motivo}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded font-bold ${o.gravidade === 'GRAVE' ? 'bg-red-100 text-red-600' :
                                        o.gravidade === 'MEDIA' ? 'bg-amber-100 text-amber-600' :
                                            'bg-slate-100 text-slate-600'
                                        }`}>{o.gravidade || 'LEVE'}</span>
                                </div>
                                {o.descricao && <p className="text-sm text-slate-500">{o.descricao}</p>}
                                <p className="text-xs text-slate-400 mt-2">
                                    {new Date(o.data).toLocaleDateString('pt-BR')} • {o.cargo_na_epoca}
                                    {o.supervisor && ` • Supervisor: ${o.supervisor}`}
                                </p>
                            </div>
                            <div className="text-center">
                                <span className="block text-2xl font-bold text-red-500">{o.pontuacao}</span>
                                <span className="text-[9px] uppercase font-bold text-slate-400">Pontos</span>
                            </div>
                        </CardContent>
                    </Card>
                )) : (
                    <Card className="shadow-sm">
                        <CardContent className="p-8 text-center">
                            <p className="text-sm text-slate-400 italic">Nenhuma ocorrência registrada. Parabéns!</p>
                        </CardContent>
                    </Card>
                )}
            </div>

        </div>
    )
}
