import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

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

const schema = z.object({
  nome: z.string().min(3).max(100),
  email: z.string().email().max(200),
  whatsapp: z.string().refine((val) => {
    const nums = val.replace(/\D/g, '');
    return nums.length === 10 || nums.length === 11;
  }),
  tipo: z.string().max(50).optional(),
  perfilInteresse: z.string().max(200).optional(),
  // Prova de consentimento LGPD — repassada ao webhook para registro.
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

  const webhookUrl = process.env.WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json({ error: 'Serviço indisponível.' }, { status: 503 });
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Source': 'comprec-website',
  };

  if (process.env.WEBHOOK_SECRET) {
    headers['Authorization'] = `Bearer ${process.env.WEBHOOK_SECRET}`;
  }

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(parsed.data),
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: 'Erro ao enviar.' }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: 'Erro ao enviar.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
