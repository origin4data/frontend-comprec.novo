import type { Metadata } from 'next';
import { Hero } from '@/components/Hero';
import { Stats } from '@/components/Stats';
import { Benefits } from '@/components/Benefits';
import { HowItWorks } from '@/components/HowItWorks';
import { Depoimentos } from '@/components/Depoimentos';
import { ContactSection } from '@/components/ContactSection';
import { FAQ } from '@/components/FAQ';
import { perguntasFrequentes } from '@/data/perguntasFrequentes';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Antecipe seus Precatórios com Segurança | Comprec',
  description:
    'Especialistas em consultoria e antecipação de precatórios federais, estaduais e municipais. Transforme seu direito em dinheiro com transparência e agilidade.',
  alternates: { canonical: '/' },
};

function FaqJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: perguntasFrequentes.map((item) => ({
      '@type': 'Question',
      name: item.pergunta,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.resposta,
      },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

function ServiceJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Antecipação de Precatórios',
    provider: {
      '@type': 'LegalService',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    areaServed: { '@type': 'Country', name: 'Brazil' },
    description:
      'Consultoria e antecipação de precatórios federais, estaduais e municipais com segurança jurídica e agilidade.',
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function HomePage() {
  return (
    <>
      <FaqJsonLd />
      <ServiceJsonLd />
      <div className="w-full overflow-x-hidden">
        <Hero />
        <Stats />
        <Depoimentos />
        <HowItWorks />
        <Benefits />
        <FAQ />
        <ContactSection />
      </div>
    </>
  );
}
