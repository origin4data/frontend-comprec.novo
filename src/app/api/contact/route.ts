import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { montarLeadRequest } from '@/lib/leads';

// Rate limiter simples em memória (5 envios/minuto por IP)
const rateLimitMap = new Map<string, { count: number; reset: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.reset) {
    rateLimitMap.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  if (entry.count >= 5) return true;
  entry.count++;
  return false;
}

/**
 * O host da API redireciona http → https com 301. Um POST que segue 301 é
 * reescrito como GET e perde o body (a API responde 500 "Erro interno
 * inesperado"), então http vira https aqui — exceto em ambiente local.
 */
function baseSegura(url: string): string {
  const limpa = url.trim().replace(/\/+$/, '');
  if (!limpa.startsWith('http://')) return limpa;

  const host = limpa.slice('http://'.length).split('/')[0].split(':')[0];
  if (host === 'localhost' || host === '127.0.0.1') return limpa;

  return `https://${limpa.slice('http://'.length)}`;
}

const API_BASE = baseSegura(
  process.env.COMPREC_API_URL || 'https://api.comprec.origindata.com.br'
);

const LEADS_ENDPOINT = `${API_BASE}/api/public/leads`;

// Limites espelham o LeadRequest da API (maxLength 150) — passar disso é 400 lá.
const schema = z.object({
  nome: z.string().min(3).max(150),
  email: z.string().email().max(150),
  whatsapp: z.string().refine((val) => {
    const nums = val.replace(/\D/g, '');
    return nums.length === 10 || nums.length === 11;
  }),
  tipo: z.string().max(50).optional(),
  perfilInteresse: z.string().max(200).optional(),
  // Consentimento LGPD e perfil de interesse não existem no LeadRequest;
  // ficam no log até a API expor campos para eles.
  consent: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

  if (isRateLimited(ip)) {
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

  if (parsed.data.perfilInteresse) {
    console.info(
      `[lead] perfil de interesse "${parsed.data.perfilInteresse}" não enviado — sem campo no LeadRequest`
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(LEADS_ENDPOINT, {
      method: 'POST',
      // Endpoint público: nada de Authorization — o filtro JWT rejeita
      // um token que não seja JWT válido e devolve 401.
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Source': 'comprec-website',
      },
      body: JSON.stringify(lead),
      cache: 'no-store',
      // Um redirect aqui significaria POST virando GET sem body — melhor falhar.
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    console.error('[lead] falha de rede ao chamar a API:', err);
    return NextResponse.json({ error: 'Erro ao enviar.' }, { status: 502 });
  }

  if (!upstream.ok) {
    const detalhe = await upstream.text().catch(() => '');
    console.error(`[lead] API respondeu ${upstream.status}: ${detalhe}`);

    // 4xx é dado recusado pela API; 5xx é problema do backend.
    const status = upstream.status >= 400 && upstream.status < 500 ? 400 : 502;
    return NextResponse.json(
      { error: 'Erro ao enviar.', status: upstream.status },
      { status }
    );
  }

  const criado = await upstream.json().catch(() => null);

  return NextResponse.json({ ok: true, id: criado?.id ?? null }, { status: 201 });
}
