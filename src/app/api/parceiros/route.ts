import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { postJson } from '@/lib/comprec/api';
import {
  ContaDeServicoIndisponivelError,
  getServiceToken,
} from '@/lib/comprec/auth';
import { montarParceiroRequest } from '@/lib/leads';
import { ipDaRequisicao, isRateLimited } from '@/lib/rateLimit';

/**
 * Recepção do formulário de parceria (`/parceiros`).
 *
 * Grava na tabela de parceiros, não na de leads — é isto que separa os dois
 * formulários. Como `POST /api/parceiros` exige ADMIN/GERENTE, a chamada vai
 * com o token da conta de serviço.
 */

// Limites espelham o ParceiroRequest da API (maxLength 150).
const schema = z.object({
  nome: z.string().min(3).max(150),
  email: z.string().email().max(150),
  whatsapp: z.string().refine((val) => {
    const nums = val.replace(/\D/g, '');
    return nums.length === 10 || nums.length === 11;
  }),
  // Sem campo correspondente no ParceiroRequest; ficam no log.
  perfilInteresse: z.string().max(200).optional(),
  consent: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  if (isRateLimited('parceiros', ipDaRequisicao(req.headers))) {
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

  const parceiro = montarParceiroRequest(parsed.data);
  if (!parceiro) {
    return NextResponse.json({ error: 'WhatsApp inválido.' }, { status: 400 });
  }

  if (parsed.data.perfilInteresse) {
    console.info(
      `[parceiro] perfil de interesse "${parsed.data.perfilInteresse}" não enviado — sem campo no ParceiroRequest`
    );
  }

  let resposta;
  try {
    resposta = await postJson(
      '/api/parceiros',
      parceiro,
      await getServiceToken()
    );

    // 401 com token em mãos: revogado ou expirado antes da margem. Uma
    // segunda tentativa com token novo resolve; a terceira não existiria.
    if (resposta.status === 401) {
      console.warn('[parceiro] 401 com token em cache — refazendo login');
      resposta = await postJson(
        '/api/parceiros',
        parceiro,
        await getServiceToken(true)
      );
    }
  } catch (err) {
    if (err instanceof ContaDeServicoIndisponivelError) {
      console.error('[parceiro] conta de serviço indisponível:', err.message);
      return NextResponse.json(
        { error: 'Serviço indisponível.' },
        { status: 503 }
      );
    }

    console.error('[parceiro] falha de rede ao chamar a API:', err);
    return NextResponse.json({ error: 'Erro ao enviar.' }, { status: 502 });
  }

  if (!resposta.ok) {
    console.error(
      `[parceiro] API respondeu ${resposta.status}: ${resposta.texto}`
    );

    // 401/403 aqui é problema de credencial nossa, não dado do visitante.
    if (resposta.status === 401 || resposta.status === 403) {
      return NextResponse.json(
        { error: 'Serviço indisponível.' },
        { status: 503 }
      );
    }

    const status = resposta.status >= 400 && resposta.status < 500 ? 400 : 502;
    return NextResponse.json(
      { error: 'Erro ao enviar.', status: resposta.status },
      { status }
    );
  }

  const criado = resposta.body as { id?: number } | null;

  return NextResponse.json({ ok: true, id: criado?.id ?? null }, { status: 201 });
}
