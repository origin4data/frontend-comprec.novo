// Rastreamento (GA4 + Meta Pixel). Os IDs vêm de variáveis públicas de ambiente.
// Enquanto não estiverem definidas, nenhum script carrega e nenhum evento é enviado.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
  }
}

// Evento de conversão: lead gerado por um formulário do site.
// `origem` distingue de onde veio (ex.: 'contato', 'parceiros').
export function trackLead(origem: string, detalhe?: Record<string, string | undefined>) {
  if (typeof window === 'undefined') return;
  if (window.gtag) {
    window.gtag('event', 'generate_lead', { origem, ...detalhe });
  }
  if (window.fbq) {
    window.fbq('track', 'Lead', { origem, ...detalhe });
  }
}
