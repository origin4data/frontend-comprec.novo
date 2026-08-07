/**
 * Adaptação do formulário do site para o contrato do Comprec Hub.
 * Contrato de referência: POST /api/public/leads → LeadRequest
 *   { nome, email, whatsapp, tipoPrecatorio }  — os quatro obrigatórios.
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
