"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingBag, Coffee, Car, GraduationCap, Lock } from "lucide-react"
import { useColaborador } from "@/hooks/use-supabase"
import { supabase } from "@/lib/supabase"
import { useState, useEffect } from "react"

const ICON_MAP: Record<string, any> = { 'coffee': Coffee, 'car': Car, 'graduation-cap': GraduationCap, 'shopping-bag': ShoppingBag }

export function BenefitsCatalog() {
    const [benefits, setBenefits] = useState<any[]>([])

    useEffect(() => {
        async function fetch() {
            const { data } = await supabase.from('beneficios_catalogo').select('*').eq('ativo', true)
            if (data) setBenefits(data)
        }
        fetch()
    }, [])

    return (
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle className="font-display text-2xl">Catálogo de Benefícios</DialogTitle>
                <DialogDescription>Troque seu saldo PIPJ por recompensas incríveis.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                {benefits.map((benefit) => {
                    const Icon = ICON_MAP[benefit.icone] || ShoppingBag
                    return (
                        <Card key={benefit.id} className={`border-2 ${benefit.desbloqueado ? 'border-slate-100 hover:border-accent cursor-pointer' : 'border-slate-100 opacity-60'} transition-all`}>
                            <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                                <div className={`h-12 w-12 rounded-full flex items-center justify-center ${benefit.desbloqueado ? 'bg-accent/10 text-accent-foreground' : 'bg-slate-100 text-slate-400'}`}>
                                    <Icon className="h-6 w-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm">{benefit.nome}</h4>
                                    <span className="text-xl font-display font-bold text-primary dark:text-white">R$ {Number(benefit.valor).toFixed(0)}</span>
                                </div>
                                <Button disabled={!benefit.desbloqueado} className={`w-full ${benefit.desbloqueado ? 'bg-primary' : 'bg-slate-200 text-slate-500'}`} size="sm">
                                    {benefit.desbloqueado ? 'Resgatar' : <div className="flex items-center gap-2"><Lock className="h-3 w-3" /> Bloqueado</div>}
                                </Button>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </DialogContent>
    )
}

export function WalletCard() {
    const { colaborador, loading } = useColaborador()

    if (loading) return <Card className="h-64 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-3xl border-none" />

    const saldo = Number(colaborador?.saldo_pipj || 0)

    return (
        <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-[#0F172A] dark:to-[#0B1120] border-none shadow-lg rounded-3xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5"><ShoppingBag className="h-48 w-48 rotate-12" /></div>
            <CardContent className="p-8 flex flex-col justify-between h-full relative z-10">
                <div>
                    <span className="text-sm font-bold uppercase tracking-wider text-slate-500">Saldo Atual Disponível</span>
                    <div className="text-5xl md:text-6xl font-display font-bold text-primary dark:text-white mt-2 tracking-tight">
                        R$ {saldo.toFixed(2).replace('.', ',')}
                    </div>
                    <div className="flex items-center gap-2 mt-4 text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full w-fit text-sm">
                        <span className="text-lg">↗</span> +R$ 50,00 este mês
                    </div>
                </div>
                <div className="mt-8">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button className="bg-[#001a41] dark:bg-white dark:text-[#001a41] hover:scale-105 transition-transform text-white rounded-xl px-8 py-6 text-lg font-bold shadow-xl shadow-primary/20">
                                <ShoppingBag className="mr-2 h-5 w-5" /> Resgatar Recompensas
                            </Button>
                        </DialogTrigger>
                        <BenefitsCatalog />
                    </Dialog>
                </div>
            </CardContent>
        </Card>
    )
}
