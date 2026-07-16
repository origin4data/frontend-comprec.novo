'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Play, X, ArrowRight } from 'lucide-react';
import { Section } from './ui/Section';
import { FadeIn } from './MotionWrapper';
import { gruposDepoimentos } from '@/data/videoDepoimentos';

export function Depoimentos() {
  const todos = useMemo(
    () => gruposDepoimentos.flatMap((g) => g.itens.map((item) => ({ ...item, grupo: g.etiqueta }))),
    [],
  );

  const [open, setOpen] = useState<number | null>(null);
  const atual = open !== null ? todos[open] : null;

  // Fecha com ESC e trava a rolagem do fundo enquanto o pop-up está aberto.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <Section
      variant="dark"
      spacing="normal"
      glow
      decoration={
        <div className="absolute inset-0 pointer-events-none select-none">
          {/* Foto esquerda (larga, até passar do centro) */}
          <div className="absolute inset-y-0 left-0 w-[62%]">
            <Image
              src="/background/vendedor.png"
              alt=""
              aria-hidden
              fill
              sizes="70vw"
              className="object-cover object-center grayscale opacity-[0.5]"
            />
          </div>
          {/* Foto direita — mesclada sobre a esquerda p/ preencher o meio sem buraco */}
          <div
            className="absolute inset-y-0 right-0 w-[62%]"
            style={{
              WebkitMaskImage: 'linear-gradient(to right, transparent, #000 34%)',
              maskImage: 'linear-gradient(to right, transparent, #000 34%)',
            }}
          >
            <Image
              src="/background/negocio.png"
              alt=""
              aria-hidden
              fill
              sizes="70vw"
              className="object-cover object-center grayscale opacity-[0.5]"
            />
          </div>
          {/* Vinheta lateral */}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, var(--forest-dark), transparent 22%, transparent 78%, var(--forest-dark))' }}
          />
          {/* Vinheta topo/base */}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, var(--forest-dark), transparent 34%, transparent 66%, var(--forest-dark))' }}
          />
          {/* Escurece o centro p/ leitura */}
          <div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 65% 80% at 50% 50%, var(--forest-dark) 20%, transparent 100%)' }}
          />
          <div className="absolute inset-0 bg-forest-900/15" />
        </div>
      }
    >
      {/* Cabeçalho compacto */}
      <FadeIn className="text-center max-w-2xl mx-auto mb-12">
        <span className="section-label justify-center" style={{ color: 'var(--gold-light)' }}>
          Depoimentos reais
        </span>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] text-white leading-tight mb-4">
          Quem confiou na Comprec, recebeu.
        </h2>
        <p className="text-white/55 text-sm sm:text-base leading-relaxed">
          Clientes e advogados de vários estados venderam seus precatórios com segurança — e viram o
          dinheiro cair na conta.
        </p>
      </FadeIn>

      {/* Grade de rostos (agrupada por tema) */}
      <FadeIn delay={0.05}>
        <div className="grid sm:grid-cols-2 gap-8 lg:gap-14 max-w-3xl mx-auto">
          {gruposDepoimentos.map((grupo) => (
            <div key={grupo.id}>
              <p
                className="text-[0.62rem] font-bold uppercase tracking-[0.14em] mb-3 text-center sm:text-left"
                style={{ color: 'var(--gold-light)' }}
              >
                {grupo.etiqueta}
              </p>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {grupo.itens.map((item) => {
                  const idx = todos.findIndex((t) => t.arquivo === item.arquivo);
                  return (
                    <button
                      key={item.arquivo}
                      type="button"
                      onClick={() => setOpen(idx)}
                      aria-label={`Ver depoimento de ${item.nome}`}
                      className="group relative aspect-[9/16] rounded-xl overflow-hidden ring-1 ring-white/15 hover:ring-comprec-400 hover:-translate-y-1 transition-all duration-300"
                    >
                      <Image
                        src={item.poster}
                        alt={item.nome}
                        fill
                        sizes="(max-width: 640px) 33vw, 110px"
                        className="object-cover"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-transparent to-forest-900/10" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Play className="w-4 h-4 text-white fill-white translate-x-px" />
                        </span>
                      </span>
                      <span className="absolute bottom-0 inset-x-0 p-2 text-white text-xs font-semibold text-center truncate">
                        {item.nome}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </FadeIn>

      {/* CTA */}
      <div className="mt-14 text-center">
        <p className="text-white/70 text-lg mb-6">
          A próxima história de quem <span className="text-comprec-400">recebeu</span> pode ser a sua.
        </p>
        <a href="#contato" className="btn-primary !py-4">
          Quero vender meu precatório
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>

      {/* Pop-up de vídeo */}
      {atual && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Depoimento de ${atual.nome}`}
          onClick={() => setOpen(null)}
        >
          <div
            className="relative flex flex-col md:flex-row items-center gap-6 lg:gap-10 max-w-3xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full max-w-[280px] shrink-0 aspect-[9/16] rounded-2xl overflow-hidden bg-forest-900 ring-1 ring-white/15 shadow-2xl">
              <video
                src={`/depoimentos/${atual.arquivo}`}
                poster={atual.poster}
                playsInline
                autoPlay
                controls
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>

            {/* Legenda */}
            <div className="text-center md:text-left">
              <span className="section-label justify-center md:justify-start" style={{ color: 'var(--gold-light)' }}>
                {atual.grupo}
              </span>
              <blockquote className="font-display text-xl sm:text-2xl text-white leading-snug mb-5">
                &ldquo;{atual.quote}&rdquo;
              </blockquote>
              <p className="text-white font-bold">{atual.nome}</p>
              <p className="text-white/50 text-sm">
                Consultor: {atual.consultor}
                {atual.local ? ` · ${atual.local}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Fechar"
            className="absolute top-5 right-5 sm:top-7 sm:right-7 w-11 h-11 rounded-full bg-white/10 ring-1 ring-white/25 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
    </Section>
  );
}
