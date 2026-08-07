/**
 * Acesso à Comprec Hub API.
 *
 * **Só para rotas em `app/api/*`.** A API responde 403 ao preflight de CORS,
 * então o navegador nunca fala com ela direto — e o módulo irmão `auth.ts` lê
 * credenciais do ambiente. Nada aqui pode ser importado por componente de
 * cliente.
 */

const TIMEOUT_MS = 10_000;

/**
 * O host redireciona http → https com 301. Um POST que segue 301 é reescrito
 * como GET e perde o body (a API responde 500 "Erro interno inesperado"),
 * então http vira https aqui — exceto em ambiente local.
 */
function baseSegura(url: string): string {
  const limpa = url.trim().replace(/\/+$/, '');
  if (!limpa.startsWith('http://')) return limpa;

  const host = limpa.slice('http://'.length).split('/')[0].split(':')[0];
  if (host === 'localhost' || host === '127.0.0.1') return limpa;

  return `https://${limpa.slice('http://'.length)}`;
}

export const API_BASE = baseSegura(
  process.env.COMPREC_API_URL || 'https://api.comprec.origindata.com.br'
);

export interface RespostaApi {
  ok: boolean;
  status: number;
  /** Corpo já parseado; null quando a resposta não é JSON válido. */
  body: unknown;
  /** Corpo cru, para log — o envelope de erro traz `message` e `fieldErrors`. */
  texto: string;
}

/**
 * POST em JSON. Devolve a resposta em vez de lançar em status de erro: quem
 * chama decide o que cada status vira para o visitante. Só falha de rede
 * (DNS, timeout, redirect) lança.
 */
export async function postJson(
  caminho: string,
  corpo: unknown,
  token?: string
): Promise<RespostaApi> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Source': 'comprec-website',
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const resposta = await fetch(`${API_BASE}${caminho}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(corpo),
    cache: 'no-store',
    // Um redirect aqui significaria POST virando GET sem body — melhor falhar.
    redirect: 'error',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const texto = await resposta.text().catch(() => '');

  let body: unknown = null;
  try {
    body = texto ? JSON.parse(texto) : null;
  } catch {
    body = null;
  }

  return { ok: resposta.ok, status: resposta.status, body, texto };
}
