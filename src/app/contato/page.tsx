import type { Metadata } from 'next';
import { ContactSection } from '@/components/ContactSection';
import { Section } from '@/components/ui/Section';

export const metadata: Metadata = {
  title: 'Contato',
  description:
    'Entre em contato com a Comprec. Fale com nossos consultores especializados em antecipação de precatórios. Resposta em até 24 horas úteis.',
  alternates: { canonical: '/contato' },
  openGraph: {
    title: 'Contato — Comprec',
    description: 'Fale com nossos consultores especializados em precatórios.',
  },
};

function BreadcrumbJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://comprec.com.br' },
      { '@type': 'ListItem', position: 2, name: 'Contato', item: 'https://comprec.com.br/contato' },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function ContatoPage() {
  return (
    <>
      <BreadcrumbJsonLd />
      <div className="w-full">
        {/* Cabeçalho de página — dá o offset do header e contexto à página */}
        <Section first variant="dark" spacing="compact" glow>
          <div className="text-center max-w-2xl mx-auto">
            <span
              className="inline-flex items-center justify-center gap-2.5 text-[0.65rem] font-bold uppercase tracking-[0.13em] mb-4"
              style={{ color: 'var(--gold-light)' }}
            >
              <span className="w-5 h-px opacity-45" style={{ background: 'currentColor' }} />
              Contato
            </span>
            <h1 className="font-display text-4xl sm:text-5xl text-white mb-4">
              Estamos prontos para ajudar
            </h1>
            <p className="text-white/55 text-base sm:text-lg leading-relaxed">
              Tire suas dúvidas sobre a antecipação do seu precatório. Retorno em até
              24 horas úteis, sem compromisso.
            </p>
          </div>
        </Section>
        <ContactSection />
      </div>
    </>
  );
}
