import type { Metadata } from 'next';
import { BlogContent } from './BlogContent';

export const metadata: Metadata = {
  title: 'Blog — Central de Informações',
  description:
    'Acompanhe comunicados oficiais da Comprec, notícias do mercado de precatórios e atualizações sobre antecipação de ativos judiciais.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Blog — Comprec',
    description: 'Notícias e informações sobre o mercado de precatórios.',
  },
};

function BreadcrumbJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://comprec.com.br' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://comprec.com.br/blog' },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function BlogPage() {
  return (
    <>
      <BreadcrumbJsonLd />
      <BlogContent />
    </>
  );
}
