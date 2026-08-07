/**
 * Adaptação dos formulários do site para os contratos do Comprec Hub.
 *
 * - POST /api/public/leads → LeadRequest  { nome, email, whatsapp, tipoPrecatorio }
 * - POST /api/parceiros    → ParceiroRequest { nome, email, whatsapp }
 *
 * Os dois formulários gravam em tabelas diferentes: a separação é o endpoint
 * de destino, não uma coluna. `tipoPrecatorio` não serve de discriminador — é
 * um enum fechado no backend, e um valor fora da lista derruba a API com 500.
 */

export const TIPOS_PRECATORIO = [
  'FEDERAL',
  'ESTADUAL',
  'MUNICIPAL',
  'NAO_SEI',
] as const;

export type TipoPrecatorio = (typeof TIPOS_PRECATORIO)[number];

export interface LeadRequest {
  nome: string;
  email: string;
  whatsapp: string;
  tipoPrecatorio: TipoPrecatorio;
}

/** Formulário do site: o que os componentes enviam para /api/contact. */
export interface FormularioLead {
  nome: string;
  email: string;
  whatsapp: string;
  tipo?: string;
}

const DDI_BRASIL = '55';

/**
 * A API valida whatsapp com `\+?[0-9]{10,15}` — a máscara do formulário
 * ("(21) 98982-2163") reprovaria. Aqui vira só dígitos, com DDI na frente
 * quando o número vem no formato nacional (DDD + 8 ou 9 dígitos).
 * Segue a convenção de `SITE_CONFIG.phoneClean`: sem o "+".
 */
export function normalizarWhatsApp(valor: string): string | null {
  const digitos = valor.replace(/\D/g, '');
  const completo =
    digitos.length === 10 || digitos.length === 11
      ? `${DDI_BRASIL}${digitos}`
      : digitos;

  return /^[0-9]{10,15}$/.test(completo) ? completo : null;
}

const POR_ROTULO: Record<string, TipoPrecatorio> = {
  FEDERAL: 'FEDERAL',
  ESTADUAL: 'ESTADUAL',
  MUNICIPAL: 'MUNICIPAL',
  NAO_SEI: 'NAO_SEI',
  'NAO SEI': 'NAO_SEI',
  'NAO SEI INFORMAR': 'NAO_SEI',
  'NÃO SEI': 'NAO_SEI',
  'NÃO SEI INFORMAR': 'NAO_SEI',
};

/**
 * Aceita tanto o valor do enum quanto o rótulo exibido no select
 * ("Não sei informar"), para não quebrar se algum formulário antigo
 * continuar mandando o texto. Sem valor → NAO_SEI, já que a API exige
 * o campo e o formulário de parceiros não pergunta o tipo.
 */
export function normalizarTipoPrecatorio(valor?: string | null): TipoPrecatorio {
  if (!valor) return 'NAO_SEI';

  const chave = valor.trim().toUpperCase().replace(/\s+/g, ' ');

  return POR_ROTULO[chave] ?? 'NAO_SEI';
}

export function montarLeadRequest(form: FormularioLead): LeadRequest | null {
  const whatsapp = normalizarWhatsApp(form.whatsapp);
  if (!whatsapp) return null;

  return {
    nome: form.nome.trim(),
    email: form.email.trim().toLowerCase(),
    whatsapp,
    tipoPrecatorio: normalizarTipoPrecatorio(form.tipo),
  };
}

export interface ParceiroRequest {
  nome: string;
  email: string;
  whatsapp: string;
}

/** Formulário de parceria: o que /parceiros envia para /api/parceiros. */
export interface FormularioParceiro {
  nome: string;
  email: string;
  whatsapp: string;
}

/**
 * Parceiro usa o mesmo regex de WhatsApp do lead, mas **não tem
 * tipoPrecatorio** — mandar o campo a mais é inofensivo (o Spring ignora
 * propriedade desconhecida por padrão), mas o contrato é este.
 */
export function montarParceiroRequest(
  form: FormularioParceiro
): ParceiroRequest | null {
  const whatsapp = normalizarWhatsApp(form.whatsapp);
  if (!whatsapp) return null;

  return {
    nome: form.nome.trim(),
    email: form.email.trim().toLowerCase(),
    whatsapp,
  };
}
