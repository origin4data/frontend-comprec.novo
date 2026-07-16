'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Section } from './ui/Section';
import { SectionHeader } from './ui/SectionHeader';

const steps = [
  {
    number: '01',
    title: 'Consulte seu Caso',
    description:
      'Entre em contato com nossa equipe de especialistas. Analisamos seu precatório — federal, estadual ou municipal — sem nenhum custo inicial.',
    image: '/images/documento-comprec.webp',
    alt: 'Consulta de precatório',
  },
  {
    number: '02',
    title: 'Análise Especializada',
    description:
      'Nossos consultores jurídicos avaliam toda a documentação, viabilidade e valor do ativo judicial, garantindo máxima segurança à operação.',
    image: '/images/juridico-comprec.webp',
    alt: 'Consultoria especializada',
  },
  {
    number: '03',
    title: 'Antecipação Realizada',
    description:
      'Após a aprovação, você recebe o valor antecipado com total transparência. Processo ágil, seguro e acompanhado em cada etapa.',
    image: '/images/pagamento-comprec.webp',
    alt: 'Antecipação concluída',
  },
];

export function HowItWorks() {
  return (
    <Section
      variant="light"
      spacing="normal"
      decoration={
        <div className="absolute inset-0 pointer-events-none select-none">
          {/* Imagem única full-width, bem sutil, fundida no branco */}
          <Image
            src="/precatorio.png"
            alt=""
            aria-hidden
            fill
            sizes="100vw"
            className="object-cover object-center grayscale opacity-[0.12]"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, #fff, transparent 22%, transparent 78%, #fff)' }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, #fff, #fff 10%, transparent 44%, transparent 74%, #fff)' }}
          />
          <div className="absolute inset-0 bg-white/25" />
        </div>
      }
    >

        {/* Header */}
        <SectionHeader
          label="Como Funciona"
          title="Três passos para antecipar seu precatório"
          description="Um processo simples, transparente e acompanhado por especialistas do início ao fim."
        />

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.15, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="group relative"
            >
              {/* Connector arrow (desktop) */}
              {i < steps.length - 1 && (
                <div className="hidden md:flex absolute -right-3 top-28 z-10 items-center justify-center w-6 h-6 rounded-full bg-white shadow-sm border border-gray-100">
                  <ArrowRight className="w-3 h-3 text-gray-300" />
                </div>
              )}

              {/* Card */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 transition-all duration-500 group-hover:shadow-xl group-hover:-translate-y-2">

                {/* Image */}
                <div className="relative h-52 overflow-hidden bg-gray-100">
                  <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                  {/* Step number overlay */}
                  <div
                    className="absolute top-4 left-4 w-10 h-10 rounded-xl flex items-center justify-center font-display text-sm font-normal text-white"
                    style={{ background: 'rgba(6,48,42,0.85)', backdropFilter: 'blur(8px)' }}
                  >
                    {step.number}
                  </div>
                </div>

                {/* Content */}
                <div className="p-7">
                  {/* Gold accent */}
                  <div
                    className="w-10 h-px mb-5"
                    style={{ background: 'linear-gradient(to right, var(--gold), transparent)' }}
                  />
                  <h3 className="font-display text-xl text-gray-900 mb-3 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-14 text-center"
        >
          <button
            type="button"
            onClick={() =>
              document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="btn-primary text-base"
          >
            Iniciar minha Consulta Gratuita
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
    </Section>
  );
}
