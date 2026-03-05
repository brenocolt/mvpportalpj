'use server';

import bcrypt from 'bcryptjs';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function approveAccountRequest(id: string) {
    const supabase = createServerSupabaseClient();

    // 1. Get the request
    const { data: req, error: reqError } = await supabase
        .from('solicitacoes_conta')
        .select('*')
        .eq('id', id)
        .single();

    if (reqError || !req) {
        return { success: false, error: reqError?.message || 'Solicitação não encontrada.' };
    }

    if (req.status !== 'PENDENTE') {
        return { success: false, error: 'A solicitação já foi processada.' };
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(req.senha, 10);

    // 3. Create Colaborador
    const { data: newColaborador, error: colabError } = await supabase
        .from('colaboradores')
        .insert({
            nome: req.nome,
            cargo_atual: req.cargo,
            nucleo_atual: req.nucleo,
            safra: req.safra,
            semestre_ingresso: req.semestre_ingresso,
            data_nascimento: req.data_nascimento,
            cpf: req.cpf,
            endereco: req.endereco,
            matricula: req.matricula,
            telefone: req.telefone,
            email_pessoal: req.email_pessoal,
            email_corporativo: req.email_corporativo,
            hobby: req.hobby,
            chocolate_favorito: req.chocolate_favorito,
            serie_filme_favorito: req.serie_filme_favorito,
        })
        .select('id')
        .single();

    if (colabError || !newColaborador) {
        return { success: false, error: 'Erro ao criar perfil de colaborador: ' + colabError?.message };
    }

    // 4. Create User Access
    const { error: userError } = await supabase
        .from('users')
        .insert({
            email: req.email_corporativo,
            senha: hashedPassword,
            role: 'COLABORADOR',
            colaborador_id: newColaborador.id,
            // id column uses default gen_random_uuid(), but wait!
            // According to earlier logic: "1-Coloque o mesmo id nas tabelas de users e colaboradores. o id de user é diferente do id na table de colaborador quero que coloque o mesmo id nos dois"
            // So we MUST set users.id = newColaborador.id!
            id: newColaborador.id
        });

    if (userError) {
        // Rollback colaborador? Supabase REST API doesn't easily do transactions without RPC.
        // We will just return the error.
        return { success: false, error: 'Erro ao criar acesso de usuário: ' + userError.message };
    }

    // 4.5. MOCK/INIT MILHAS_SALDO
    const { error: saldoError } = await supabase
        .from('milhas_saldo')
        .insert({
            colaborador_id: newColaborador.id,
            saldo_disponivel: 0
        });

    if (saldoError) {
        return { success: false, error: 'Erro ao inicializar saldo de milhas: ' + saldoError.message };
    }

    // 5. Update Request Status
    await supabase.from('solicitacoes_conta').update({ status: 'APROVADA' }).eq('id', id);

    return { success: true };
}

export async function deleteUserCompletely(colaboradorId: string) {
    const supabase = createServerSupabaseClient();

    // We first delete from foreign keys dependent on colaborador
    await supabase.from('milhas_saldo').delete().eq('colaborador_id', colaboradorId);
    await supabase.from('ocorrencias').delete().eq('colaborador_id', colaboradorId);
    await supabase.from('milhas_trocas').delete().eq('colaborador_id', colaboradorId);
    await supabase.from('solicitacoes_remocao').delete().eq('colaborador_id', colaboradorId);
    await supabase.from('solicitacoes_saque').delete().eq('colaborador_id', colaboradorId);

    // Deletamos o collab; como tem "ON DELETE SET NULL" ou "ON DELETE CASCADE" nas FK, a gente precisa limpar tbm a table users, ou ele apaga os dois se os IDs sao os mesmos.
    const { error: userErr } = await supabase.from('users').delete().eq('colaborador_id', colaboradorId);

    if (userErr) {
        return { success: false, error: 'Erro ao deletar acesso de usuário: ' + userErr.message };
    }

    const { error: colabErr } = await supabase.from('colaboradores').delete().eq('id', colaboradorId);

    if (colabErr) {
        return { success: false, error: 'Erro ao deletar perfil do colaborador: ' + colabErr.message };
    }

    return { success: true };
}
