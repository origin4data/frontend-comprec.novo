'use client';

import Image from 'next/image';
import { pilares } from '@/data/pilares';
import { StaggerContainer, StaggerItem } from './MotionWrapper';
import { Section } from './ui/Section';
import { SectionHeader } from './ui/SectionHeader';

export function Benefits() {
  return (
    <Section
      variant="dark"
      spacing="normal"
      glow
      decoration={
        <div className="absolute inset-0 pointer-events-none select-none">
          {/* Imagem única full-width (sem emenda) */}
          <Image
            src="/background/mao.png"
            alt=""
            aria-hidden
            fill
            sizes="100vw"
            className="object-cover object-center grayscale opacity-[0.45]"
          />
          {/* Máscaras — funde no verde e mantém o centro escuro p/ leitura */}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, var(--forest-dark), transparent 24%, transparent 76%, var(--forest-dark))' }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, var(--forest-dark), transparent 30%, transparent 70%, var(--forest-dark))' }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 70% 82% at 50% 50%, var(--forest-dark) 18%, transparent 100%)' }}
          />
          <div className="absolute inset-0 bg-forest-900/20" />
        </div>
      }
    >

        {/* Header */}
        <SectionHeader
          variant="dark"
          label="Nossos Valores"
          title="Os pilares que sustentam cada operação"
          description="Cada processo conduzido com clareza, rigor jurídico e respeito à história de cada cliente."
        />

        {/* Pillars */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10 backdrop-blur-md">
          {pilares.map((pilar, index) => (
            <StaggerItem key={index}>
              <div className="group relative bg-forest-900/55 p-8 lg:p-10 xl:p-12 h-full transition-all duration-500 hover:bg-forest-900/40 overflow-hidden">

                {/* Hover top-border gold accent */}
                <div
                  className="absolute top-0 left-0 right-0 h-px transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
                  style={{ background: 'linear-gradient(to right, var(--gold), transparent)' }}
                />

                {/* Ícone + Título */}
                <div className="flex items-center gap-3 mb-4">
                  <pilar.icone
                    className="w-6 h-6 text-comprec-400 shrink-0"
                    strokeWidth={1.5}
                  />
                  <h3 className="text-lg font-bold text-white leading-snug">
                    {pilar.titulo}
                  </h3>
                </div>
                <p className="text-white/45 leading-relaxed text-sm">
                  {pilar.descricao}
                </p>

                {pilar.destaque && (
                  <div className="mt-8 pt-6 border-t border-white/5">
                    <p
                      className="text-xs leading-relaxed italic"
                      style={{ color: 'var(--gold-light)', opacity: 0.7 }}
                    >
                      {pilar.destaque}
                    </p>
                  </div>
                )}
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
    </Section>
  );
}
