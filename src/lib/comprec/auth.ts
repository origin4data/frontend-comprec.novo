import { postJson } from './api';

/**
 * Token da conta de serviço do site.
 *
 * `POST /api/parceiros` exige ADMIN/GERENTE — `/api/public/leads` é o único
 * endpoint aberto da API. O site faz login com um usuário dedicado e guarda o
 * access token na memória do processo.
 *
 * **Só para rotas em `app/api/*`.** Lê `COMPREC_API_EMAIL`/`COMPREC_API_SENHA`
 * do ambiente; nenhuma dessas variáveis é `NEXT_PUBLIC_`, então nada disso
 * chega ao navegador.
 */

/** Renova um pouco antes do vencimento, para não usar token na virada. */
const MARGEM_MS = 30_000;

/** Usado só quando o token não traz `exp` legível. */
const VALIDADE_PADRAO_MS = 5 * 60_000;

interface TokenEmCache {
  token: string;
  expiraEm: number;
}

let cache: TokenEmCache | null = null;

/**
 * Login em curso. Dois envios simultâneos compartilham a mesma promessa em
 * vez de dispararem dois logins.
 */
let loginEmAndamento: Promise<TokenEmCache> | null = null;

export class ContaDeServicoIndisponivelError extends Error {}

/**
 * Prazo lido do `exp` do próprio JWT, e não do `expiresIn` do TokenResponse.
 *
 * O `exp` está em segundos (padrão JWT), mas o `expiresIn` da resposta vem em
 * **milissegundos**, apesar do OpenAPI declarar `int64` de segundos — 900000
 * para um token de 15 minutos. Tratar `expiresIn` como segundos daria um cache
 * de ~10 dias para um token que morre em 15 minutos, e toda requisição depois
 * disso levaria 401. Ler do `exp` é imune à unidade do campo.
 */
function expiracaoDoToken(token: string, agora: number): number {
  const payload = token.split('.')[1];
  if (!payload) return agora + VALIDADE_PADRAO_MS;

  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const preenchido = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '='
    );
    const claims: unknown = JSON.parse(atob(preenchido));

    const exp = (claims as { exp?: unknown })?.exp;
    return typeof exp === 'number' ? exp * 1000 : agora + VALIDADE_PADRAO_MS;
  } catch {
    return agora + VALIDADE_PADRAO_MS;
  }
}

async function autenticar(): Promise<TokenEmCache> {
  const email = process.env.COMPREC_API_EMAIL;
  const senha = process.env.COMPREC_API_SENHA;

  if (!email || !senha) {
    throw new ContaDeServicoIndisponivelError(
      'COMPREC_API_EMAIL e COMPREC_API_SENHA não configuradas.'
    );
  }

  const resposta = await postJson('/api/auth/login', { email, senha });

  if (!resposta.ok) {
    throw new ContaDeServicoIndisponivelError(
      `Login da conta de serviço falhou (${resposta.status}): ${resposta.texto}`
    );
  }

  const token = (resposta.body as { accessToken?: unknown })?.accessToken;
  if (typeof token !== 'string' || !token) {
    throw new ContaDeServicoIndisponivelError(
      'Login sem accessToken na resposta.'
    );
  }

  return { token, expiraEm: expiracaoDoToken(token, Date.now()) };
}

/**
 * Token válido da conta de serviço, do cache quando possível.
 *
 * `renovar: true` descarta o cache e refaz o login — é o que a rota usa
 * depois de um 401, caso o token tenha sido revogado antes do prazo.
 *
 * O cache vive na memória da instância: em serverless, cada instância nova
 * refaz o login uma vez. É um login a mais por cold start, não um problema de
 * correção.
 */
export async function getServiceToken(renovar = false): Promise<string> {
  const agora = Date.now();

  if (!renovar && cache && agora < cache.expiraEm - MARGEM_MS) {
    return cache.token;
  }

  if (renovar) cache = null;

  // Sem o compartilhamento, dois envios simultâneos logariam em paralelo.
  loginEmAndamento ??= autenticar()
    .then((novo) => {
      cache = novo;
      return novo;
    })
    .finally(() => {
      loginEmAndamento = null;
    });

  return (await loginEmAndamento).token;
}
