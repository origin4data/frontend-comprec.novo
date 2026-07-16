import type { Metadata } from 'next';
import { ParceirosContent } from './ParceirosContent';

export const metadata: Metadata = {
  title: 'Programa de Parceiros',
  description:
    'Indique precatórios e seja comissionado. Programa de parceria da Comprec para advogados, empresários, consultores e profissionais de networking.',
  alternates: { canonical: '/parceiros' },
  openGraph: {
    title: 'Programa de Parceiros — Comprec',
    description: 'Indique precatórios e seja comissionado com segurança jurídica.',
  },
};

function BreadcrumbJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://comprec.com.br' },
      { '@type': 'ListItem', position: 2, name: 'Programa de Parceiros', item: 'https://comprec.com.br/parceiros' },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function ParceirosPage() {
  return (
    <>
      <BreadcrumbJsonLd />
      <ParceirosContent />
    </>
  );
}
