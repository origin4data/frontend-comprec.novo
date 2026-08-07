/**
 * Rate limiter simples em memória, por balde nomeado.
 *
 * Cada rota usa o seu balde, para o limite de um formulário não consumir a
 * cota do outro. Vale por instância do processo — suficiente para conter
 * envio repetido de formulário, não para bloquear ataque distribuído.
 */

const baldes = new Map<string, Map<string, { count: number; reset: number }>>();

const JANELA_MS = 60_000;
const LIMITE_PADRAO = 5;

export function isRateLimited(
  balde: string,
  chave: string,
  limite = LIMITE_PADRAO
): boolean {
  const agora = Date.now();

  let contadores = baldes.get(balde);
  if (!contadores) {
    contadores = new Map();
    baldes.set(balde, contadores);
  }

  const entrada = contadores.get(chave);
  if (!entrada || agora > entrada.reset) {
    contadores.set(chave, { count: 1, reset: agora + JANELA_MS });
    return false;
  }

  if (entrada.count >= limite) return true;

  entrada.count++;
  return false;
}

/** IP do cliente atrás de proxy, ou "unknown" quando não dá para saber. */
export function ipDaRequisicao(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
}
