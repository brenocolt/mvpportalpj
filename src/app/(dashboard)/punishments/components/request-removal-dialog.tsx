"use client"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ShieldCheck, Upload, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useColaborador } from "@/hooks/use-supabase"

const ACTIVITIES = [
    {
        label: "Desenvolvimento - retirada de 1 ponto",
        value: "1",
        items: [
            "Fazer um curso que agregue a sua formação e a Produtiva, com certificado",
            "Dar treinamento interno para Produtiva (Turbinar, Calcificar, PTPJ, Take Off, entre outros)",
            "Participar de um bench",
            "Indicar um lead quente que seja convertido em reunião de proposta"
        ]
    },
    {
        label: "Crescimento – retirada de 2 pontos",
        value: "2",
        items: [
            "Dar treinamento para outra EJ",
            "Dar treinamento em consultoria/assessoria desde que esse não esteja previsto em cronograma",
            "Obter CSAT 5 ou NPS 10 em uma consultoria/assessoria",
            "Fidelizar projeto que o membro faça parte da equipe de consultoria",
            "Finalizar a participação em edital (PSC, PSGP, Edital de Coordenadorias do PTPJ Edital de Diretoria)",
            "Finalizar um PDI no prazo",
            "Auxiliar na concretização de parcerias em conjunto com o núcleo da presidência"
        ]
    },
    {
        label: "Fortalecimento – retirada de 3 pontos",
        value: "3",
        items: [
            "Escrever um case (mesmo que não tenha sido montado um edital, para ficar no banco de dados)",
            "Desenvolver e finalizar um projeto de melhoria/iniciativa interna juntamente a algum dos núcleos"
        ]
    }
];

export function RequestRemovalDialog() {
    const { colaboradorId } = useColaborador()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [motivo, setMotivo] = useState("")
    const [descricao, setDescricao] = useState("")
    const [file, setFile] = useState<File | null>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0])
        }
    }

    const handleSubmit = async () => {
        if (!motivo || !descricao || !file || !colaboradorId) return;

        setLoading(true)

        try {
            let comprovante_url = null;

            // Upload the file to Supabase storage
            const fileExt = file.name.split('.').pop()
            const fileName = `remocao-${colaboradorId}-${Date.now()}.${fileExt}`
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('comprovantes')
                .upload(fileName, file)

            if (uploadError) throw uploadError;

            if (uploadData) {
                const { data } = supabase.storage.from('comprovantes').getPublicUrl(uploadData.path)
                comprovante_url = data.publicUrl
            }

            // Figure out points based on the selected string
            let points = 0;
            ACTIVITIES.forEach(group => {
                if (group.items.includes(motivo)) points = parseInt(group.value)
            })

            // Insert request
            const { error: insertError } = await supabase
                .from('solicitacoes_remocao')
                .insert({
                    colaborador_id: colaboradorId,
                    motivo: `${motivo} - ${descricao}`,
                    pontos_solicitados: points,
                    comprovante_url: comprovante_url,
                    status: 'PENDENTE'
                })

            if (insertError) throw insertError;

            // Success
            setOpen(false)
            setMotivo("")
            setDescricao("")
            setFile(null)

            window.location.reload();

        } catch (error) {
            console.error("Error submitting request:", error)
            alert("Erro ao enviar solicitação.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/20">
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Solicitar Remoção de Pontos
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-[#0f172a] border-slate-200 dark:border-white/10 rounded-3xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-display font-bold text-slate-900 dark:text-white">Solicitar Remoção de Pontos</DialogTitle>
                </DialogHeader>

                <div className="grid gap-6 py-4">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Motivo / Atividade</label>
                        <Select value={motivo} onValueChange={setMotivo}>
                            <SelectTrigger className="w-full text-left whitespace-normal break-words [&>span]:line-clamp-none h-auto min-h-11 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 rounded-xl">
                                <SelectValue placeholder="Selecione o motivo..." />
                            </SelectTrigger>
                            <SelectContent className="bg-white dark:bg-[#0f172a] border-slate-200 dark:border-white/10 rounded-xl w-[calc(100vw-3rem)] sm:w-[450px] max-h-[300px]">
                                {ACTIVITIES.map((group) => (
                                    <SelectGroup key={group.value}>
                                        <SelectLabel className="font-bold text-blue-600 dark:text-blue-400">{group.label}</SelectLabel>
                                        {group.items.map((item) => (
                                            <SelectItem key={item} value={item} className="text-xs cursor-pointer py-2 hover:bg-slate-100 dark:hover:bg-white/10">
                                                {item}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Descrição Detalhada</label>
                        <Textarea
                            value={descricao}
                            onChange={(e) => setDescricao(e.target.value)}
                            placeholder="Descreva brevemente os detalhes..."
                            className="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 rounded-xl resize-none"
                            rows={3}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Comprovante</label>
                        <div className="flex items-center justify-center w-full">
                            <label htmlFor="dropzone-file-remocao" className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 dark:border-slate-700 border-dashed rounded-xl cursor-pointer bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <Upload className="w-8 h-8 mb-3 text-slate-400" />
                                    <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
                                        <span className="font-bold">Clique para enviar</span> ou arraste o arquivo
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG ou PDF (Máx. 5MB)</p>
                                </div>
                                <input id="dropzone-file-remocao" type="file" className="hidden" accept="image/png, image/jpeg, application/pdf" onChange={handleFileChange} />
                            </label>
                        </div>
                        {file && (
                            <p className="text-xs text-emerald-600 font-bold mt-1 text-center">Arquivo selecionado: {file.name}</p>
                        )}
                        {!file && (
                            <p className="text-xs text-rose-500 font-bold mt-1 text-center">O envio do comprovante é obrigatório.</p>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        disabled={loading || !motivo || !descricao || !file}
                        onClick={handleSubmit}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-11"
                    >
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                        {loading ? "Enviando..." : "Confirmar Solicitação"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
