'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { type ArtigoBlog } from '@/data/noticias';
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/MotionWrapper';
import { Section } from '@/components/ui/Section';
import { InstagramFeed } from '@/components/InstagramFeed';

interface RssItem {
  title?: string;
  description?: string;
  author?: string;
  pubDate?: string;
  link?: string;
  thumbnail?: string;
  enclosure?: { link?: string; type?: string };
}

// Imagens de fallback com tema jurídico/financeiro (usadas só quando a notícia não tem thumbnail)
const MARKET_IMAGES = [
  'https://images.unsplash.com/photo-1589216532372-1c2a367900d9?auto=format&fit=crop&q=80&w=800', // balança da justiça
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&q=80&w=800', // biblioteca jurídica
  'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=800', // assinatura de contrato
  'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&q=80&w=800', // reunião de negócios
  'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800', // gráfico financeiro
  'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800', // livros jurídicos
];

const FALLBACK_ARTICLES: Omit<ArtigoBlog, 'imagem'>[] = [
  { id: 'fb-0', titulo: 'Governo prevê quitação recorde de precatórios neste ano', resumo: 'Fique por dentro das últimas atualizações sobre precatórios no Brasil.', autor: 'Portal G1', data: 'Fevereiro 2026', link: 'https://news.google.com/search?q=precatorios', fonte: 'Portal de Notícias' },
  { id: 'fb-1', titulo: 'STF aprova novas medidas para agilizar pagamentos de dívidas judiciais', resumo: 'Fique por dentro das últimas atualizações sobre precatórios no Brasil.', autor: 'Estadão', data: 'Fevereiro 2026', link: 'https://news.google.com/search?q=precatorios', fonte: 'Portal de Notícias' },
  { id: 'fb-2', titulo: 'Especialistas alertam para cuidados na antecipação de ativos', resumo: 'Fique por dentro das últimas atualizações sobre precatórios no Brasil.', autor: 'Valor Econômico', data: 'Fevereiro 2026', link: 'https://news.google.com/search?q=precatorios', fonte: 'Portal de Notícias' },
  { id: 'fb-3', titulo: 'Orçamento federal destina R$ 70 bi para precatórios', resumo: 'Fique por dentro das últimas atualizações sobre precatórios no Brasil.', autor: 'InfoMoney', data: 'Fevereiro 2026', link: 'https://news.google.com/search?q=precatorios', fonte: 'Portal de Notícias' },
  { id: 'fb-4', titulo: 'Municípios começam a receber repasses atrasados', resumo: 'Fique por dentro das últimas atualizações sobre precatórios no Brasil.', autor: 'Folha de S.Paulo', data: 'Fevereiro 2026', link: 'https://news.google.com/search?q=precatorios', fonte: 'Portal de Notícias' },
  { id: 'fb-5', titulo: 'Mercado de cessão de crédito ganha novas regras de segurança', resumo: 'Fique por dentro das últimas atualizações sobre precatórios no Brasil.', autor: 'Migalhas', data: 'Fevereiro 2026', link: 'https://news.google.com/search?q=precatorios', fonte: 'Portal de Notícias' },
];

// Feeds RSS (ex.: Google News) trazem a descrição como HTML com entidades
// escapadas (&lt;a href="..."&gt;). Decodifica, remove tags e URLs, e colapsa espaços.
function limparResumo(html?: string): string {
  if (!html) return '';
  return html
    .replace(/&amp;/g, '&')            // colapsa dupla codificação primeiro
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, ' ')          // remove tags HTML
    .replace(/https?:\/\/\S+/g, ' ')   // remove URLs soltas
    .replace(/&#\d+;/g, ' ')           // entidades numéricas restantes
    .replace(/&[a-z]+;/gi, ' ')        // entidades nomeadas restantes
    .replace(/\s+/g, ' ')
    .trim();
}

export function BlogContent() {
  const [artigos, setArtigos] = useState<ArtigoBlog[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();

    const fetchArticles = async () => {
      const shuffled = [...MARKET_IMAGES].sort(() => Math.random() - 0.5);
      const fallback: ArtigoBlog[] = FALLBACK_ARTICLES.map((a, i) => ({
        ...a,
        imagem: shuffled[i],
      }));

      try {
        const res = await fetch('/api/blog-feed', { signal: ctrl.signal });
        if (!res.ok) throw new Error('Fetch failed');

        const data = await res.json();
        if (data?.items?.length) {
          setArtigos(
            (data.items as RssItem[]).slice(0, 6).map((item, i) => {
              const thumbnail =
                (item.thumbnail?.startsWith('http') ? item.thumbnail : null) ??
                (item.enclosure?.type?.startsWith('image') && item.enclosure.link?.startsWith('http') ? item.enclosure.link : null) ??
                shuffled[i];
              const resumoLimpo = limparResumo(item.description);
              return {
                id: `rss-${i}`,
                titulo: item.title ?? fallback[i].titulo,
                resumo: resumoLimpo.length > 25 ? resumoLimpo.slice(0, 150) : fallback[i].resumo,
                imagem: thumbnail,
                autor: item.author ?? 'Fonte externa',
                data: item.pubDate
                  ? new Date(item.pubDate).toLocaleDateString('pt-BR')
                  : fallback[i].data,
                link: item.link ?? '#',
                fonte: 'Portal de Notícias',
              };
            })
          );
        } else {
          setArtigos(fallback);
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setArtigos(fallback);
      } finally {
        setCarregando(false);
      }
    };

    fetchArticles();
    return () => ctrl.abort();
  }, []);

  return (
    <div className="w-full overflow-x-hidden">
      {/* Hero */}
      <Section first variant="muted" spacing="compact" glow className="border-b border-gray-100">
        <div className="text-center">
          <FadeIn>
            <span className="section-label justify-center">
              Atualizações
            </span>
            <h1 className="font-display text-3xl sm:text-5xl text-gray-900 mb-4">
              Central de <span className="text-comprec-400">Informações</span>
            </h1>
            <p className="text-gray-500 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Comunicados oficiais da diretoria e notícias do mercado jurídico e financeiro.
            </p>
          </FadeIn>
        </div>
    </Section>

      {/* Notícias — posts do Instagram da Comprec */}
      <Section
        variant="light"
        spacing="compact"
        container={false}
        decoration={
          <div className="absolute inset-0 pointer-events-none select-none">
            <div className="absolute inset-y-0 left-0 w-[62%]">
              <Image
                src="/advogadoback.png"
                alt=""
                aria-hidden
                fill
                sizes="70vw"
                className="object-cover object-center grayscale opacity-[0.13]"
              />
            </div>
            <div
              className="absolute inset-y-0 right-0 w-[62%]"
              style={{
                WebkitMaskImage: 'linear-gradient(to right, transparent, #000 34%)',
                maskImage: 'linear-gradient(to right, transparent, #000 34%)',
              }}
            >
              <Image
                src="/precatorio.png"
                alt=""
                aria-hidden
                fill
                sizes="70vw"
                className="object-cover object-center grayscale opacity-[0.13]"
              />
            </div>
            {/* Máscaras — funde no branco e mantém texto/cards legíveis */}
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to right, #fff, transparent 22%, transparent 78%, #fff)' }}
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to bottom, #fff, transparent 26%, transparent 74%, #fff)' }}
            />
            <div className="absolute inset-0 bg-white/25" />
          </div>
        }
      >
        <div className="relative z-10 mx-auto w-full max-w-[1480px] px-5 sm:px-8">
          <FadeIn className="mb-6 sm:mb-10 pb-5 border-b border-gray-200 flex items-end justify-between gap-4">
            <div>
              <span className="section-label">Notícias</span>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-gray-900">Novidades da Comprec</h2>
            </div>
            <a
              href="https://www.instagram.com/comprecativos/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-comprec-400 hover:gap-2.5 transition-all shrink-0"
            >
              @comprecativos <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </FadeIn>
          <InstagramFeed />
        </div>
      </Section>

      {/* Mercado de Precatórios */}
      <Section variant="muted" spacing="compact">
          <FadeIn className="mb-6 sm:mb-10 pb-5 border-b border-gray-200">
            <span className="section-label">Externo</span>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-gray-900">Mercado de Precatórios</h2>
          </FadeIn>

          {carregando ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-6 h-6 border-2 border-comprec-400 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-gray-400 text-sm">Buscando notícias recentes...</p>
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {artigos.map((a) => (
                <StaggerItem key={a.id} className="min-w-0 h-full">
                  <a
                    href={a.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-gray-300 transition-colors duration-300 h-full w-full"
                  >
                    <div className="relative h-40 overflow-hidden shrink-0">
                      <Image
                        src={a.imagem}
                        alt={a.titulo}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-103 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-5 flex flex-col grow">
                      <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-comprec-400 transition-colors leading-snug">
                        {a.titulo}
                      </h3>
                      <p className="text-gray-400 text-xs mb-4 line-clamp-2 grow leading-relaxed">
                        {a.resumo}
                      </p>
                      <div className="flex items-center justify-between pt-3.5 border-t border-gray-100 mt-auto">
                        <span className="text-xs text-gray-400 font-medium truncate max-w-[60%]">
                          {a.autor}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-gray-400 group-hover:text-comprec-400 transition-colors shrink-0">
                          Ler <ExternalLink className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </a>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
    </Section>
    </div>
  );
}
