'use client';

import Image from 'next/image';
import { MessageSquare, Mail, Clock } from 'lucide-react';
import { ContactForm } from './ContactForm';
import { FadeIn } from './MotionWrapper';
import { Section } from './ui/Section';
import { SITE_CONFIG } from '@/lib/constants';

const highlights = [
  {
    icon: Clock,
    title: 'Resposta Rápida',
    desc: 'Retorno em até 24 horas úteis',
  },
  {
    icon: MessageSquare,
    title: 'Consultoria Gratuita',
    desc: 'Sem compromisso, tire suas dúvidas',
  },
  {
    icon: Mail,
    title: 'Atendimento Personalizado',
    desc: 'Soluções específicas para seu caso',
  },
];

export function ContactSection() {
  return (
    <Section
      id="contato"
      variant="dark"
      spacing="normal"
      decoration={
        <>
          {/* Fundo — equipe Comprec em painéis diagonais */}
          <div
            className="absolute inset-y-0 flex gap-1.5 overflow-hidden pointer-events-none select-none"
            style={{ left: '-12%', right: '-12%' }}
          >
            {[
              { src: 'consultor2.jpg', pos: '50% 26%' },
              { src: 'consultor4.jpg', pos: '50% 20%' },
              { src: 'consultor3.jpg', pos: '50% 30%' },
              { src: 'consultor1.jpg', pos: '50% 45%' },
            ].map(({ src, pos }, i) => (
              <div
                key={i}
                className="relative flex-1 overflow-hidden"
                style={{ transform: 'skewX(-10deg)' }}
              >
                {/* next/image não combina com o duplo skew aqui; img cru (arquivo já é leve ~65KB) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/background/${src}`}
                  alt=""
                  aria-hidden
                  className="absolute inset-0 h-full w-full object-cover grayscale opacity-[0.5]"
                  style={{ transform: 'skewX(10deg) scale(1.5)', objectPosition: pos }}
                />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-forest-900/45 pointer-events-none" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to right, rgba(6,48,42,0.96), rgba(6,48,42,0.85) 30%, rgba(6,48,42,0.4) 50%, transparent 68%)' }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, var(--forest-dark), transparent 22%, transparent 82%, var(--forest-dark))' }}
          />

          <div
            className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(72,186,184,0.07) 0%, transparent 70%)' }}
          />
          <div
            className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(196,151,58,0.04) 0%, transparent 70%)' }}
          />
          {/* Separação da seção anterior (também é escura) — degrau com fios + sombra */}
          <div
            className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)' }}
          />
          <div className="absolute top-0 left-0 right-0 h-px bg-white/10 pointer-events-none" />
          <div
            className="absolute top-px left-0 right-0 h-px pointer-events-none"
            style={{ background: 'linear-gradient(to right, transparent, var(--gold-dark), transparent)' }}
          />
        </>
      }
    >
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">

          {/* Left: Info */}
          <FadeIn direction="left" className="order-2 lg:order-1">

            <span className="section-label mb-7" style={{ color: 'rgba(196,151,58,0.65)' }}>
              Atendimento Especializado
            </span>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white mb-5 leading-tight">
              Fale com Nossos Consultores
            </h2>

            <div
              className="w-16 h-px mb-7"
              style={{ background: 'linear-gradient(to right, var(--gold), transparent)' }}
            />

            <p className="text-white/55 text-base sm:text-lg mb-10 leading-relaxed max-w-md">
              Tire todas as suas dúvidas e descubra as melhores opções para seu precatório. Sem compromisso.
            </p>

            {/* Highlights */}
            <div className="space-y-5 mb-10">
              {highlights.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4">
                  <Icon className="w-5 h-5 text-white shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-white font-semibold text-sm mb-0.5">{title}</h3>
                    <p className="text-white/60 text-xs">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct contact */}
            <div
              className="border-t pt-8 space-y-3"
              style={{ borderColor: 'rgba(255,255,255,0.08)' }}
            >
              <p className="text-white/55 text-xs uppercase tracking-wider font-medium mb-4">
                Ou entre em contato direto
              </p>
              <a
                href={`https://wa.me/${SITE_CONFIG.phoneClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-white text-lg font-bold hover:text-comprec-400 transition-colors group"
              >
                <MessageSquare className="w-5 h-5 text-comprec-400/60 group-hover:text-comprec-400 transition-colors" strokeWidth={1.5} />
                {SITE_CONFIG.phone}
              </a>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="flex items-center gap-3 text-white/55 text-sm hover:text-comprec-400 transition-colors group"
              >
                <Mail className="w-4 h-4 text-white/30 group-hover:text-comprec-400 transition-colors" strokeWidth={1.5} />
                {SITE_CONFIG.email}
              </a>
            </div>

            {/* Logo */}
            <div className="mt-10">
              <Image
                src="/images/logoNomeWhite.png"
                alt="Logo Comprec"
                width={200}
                height={40}
                className="opacity-30"
              />
            </div>
          </FadeIn>

          {/* Right: Form */}
          <FadeIn direction="right" delay={0.15} className="order-1 lg:order-2">
            <div className="bg-white p-7 sm:p-9 lg:p-10 rounded-2xl shadow-2xl">
              <h3 className="font-display text-xl sm:text-2xl text-gray-900 mb-1">
                Solicitar Contato
              </h3>
              <p className="text-sm text-gray-400 mb-7">
                Preencha os dados e retornaremos rapidamente.
              </p>
              <ContactForm />
            </div>
          </FadeIn>

        </div>
    </Section>
  );
}
