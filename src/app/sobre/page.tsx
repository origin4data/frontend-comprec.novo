import type { Metadata } from 'next';
import { AboutContent } from './AboutContent';

export const metadata: Metadata = {
  title: 'Quem Somos',
  description:
    'Conheça a COMPREC: empresa especializada na gestão e aquisição de ativos judiciais, com atuação focada em precatórios. Segurança jurídica, transparência e compromisso.',
  alternates: { canonical: '/sobre' },
  openGraph: {
    title: 'Quem Somos — Comprec',
    description: 'Conheça a COMPREC: empresa especializada na gestão e aquisição de ativos judiciais.',
  },
};

function BreadcrumbJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://comprec.com.br' },
      { '@type': 'ListItem', position: 2, name: 'Quem Somos', item: 'https://comprec.com.br/sobre' },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function SobrePage() {
  return (
    <>
      <BreadcrumbJsonLd />
      <AboutContent />
    </>
  );
}
