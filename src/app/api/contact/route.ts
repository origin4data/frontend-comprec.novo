import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { postJson } from '@/lib/comprec/api';
import { montarLeadRequest } from '@/lib/leads';
import { ipDaRequisicao, isRateLimited } from '@/lib/rateLimit';

/**
 * Recepção do formulário de contato (home, /contato e modal).
 *
 * Grava na tabela de leads via `/api/public/leads`, o único endpoint da API
 * sem autenticação. O formulário de parceria tem rota própria, em
 * `app/api/parceiros`.
 */

// Limites espelham o LeadRequest da API (maxLength 150) — passar disso é 400 lá.
const schema = z.object({
  nome: z.string().min(3).max(150),
  email: z.string().email().max(150),
  whatsapp: z.string().refine((val) => {
    const nums = val.replace(/\D/g, '');
    return nums.length === 10 || nums.length === 11;
  }),
  tipo: z.string().max(50).optional(),
  // Consentimento LGPD não existe no LeadRequest; fica no log até a API
  // expor um campo para ele.
  consent: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  if (isRateLimited('leads', ipDaRequisicao(req.headers))) {
    return NextResponse.json(
      { error: 'Muitas tentativas. Aguarde um minuto.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
  }

  const lead = montarLeadRequest(parsed.data);
  if (!lead) {
    return NextResponse.json({ error: 'WhatsApp inválido.' }, { status: 400 });
  }

  let resposta;
  try {
    resposta = await postJson('/api/public/leads', lead);
  } catch (err) {
    console.error('[lead] falha de rede ao chamar a API:', err);
    return NextResponse.json({ error: 'Erro ao enviar.' }, { status: 502 });
  }

  if (!resposta.ok) {
    console.error(`[lead] API respondeu ${resposta.status}: ${resposta.texto}`);

    // 4xx é dado recusado pela API; 5xx é problema do backend.
    const status = resposta.status >= 400 && resposta.status < 500 ? 400 : 502;
    return NextResponse.json(
      { error: 'Erro ao enviar.', status: resposta.status },
      { status }
    );
  }

  const criado = resposta.body as { id?: number } | null;

  return NextResponse.json({ ok: true, id: criado?.id ?? null }, { status: 201 });
}
