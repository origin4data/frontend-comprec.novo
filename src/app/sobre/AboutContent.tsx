'use client';

import { FadeIn } from '@/components/MotionWrapper';
import { ContactSection } from '@/components/ContactSection';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';

const valores = [
  {
    title: 'Segurança Jurídica',
    desc: 'Rigor técnico e conformidade legal em todas as operações.',
  },
  {
    title: 'Transparência',
    desc: 'Comunicação clara e objetiva em cada etapa do processo.',
  },
  {
    title: 'Confiança',
    desc: 'Relações de longo prazo baseadas em ética e respeito.',
  },
  {
    title: 'Ética',
    desc: 'Atuação responsável e comprometida com a legislação vigente.',
  },
  {
    title: 'Humanidade',
    desc: 'Cada precatório carrega uma história que merece respeito.',
  },
  {
    title: 'Compromisso',
    desc: 'Dedicação integral em cada análise e negociação realizada.',
  },
];

export function AboutContent() {
  return (
    <div className="w-full overflow-x-hidden">
      {/* Intro */}
      <Section first variant="muted" spacing="normal" glow>
        <FadeIn className="max-w-3xl mx-auto text-center">
          <span className="section-label justify-center">Sobre a Comprec</span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-gray-900 mb-8">
            Quem Somos
          </h1>
        </FadeIn>

        <FadeIn delay={0.1} className="max-w-3xl mx-auto">
          <div className="space-y-5 text-gray-600 leading-relaxed">
            <p>
              A <strong className="text-gray-900">COMPREC</strong> é uma empresa
              especializada na gestão e aquisição de ativos judiciais, com atuação
              focada em precatórios. Nascemos para transformar a espera por um
              direito reconhecido pela Justiça em uma decisão segura, consciente e
              transparente.
            </p>
            <p>
              Atuamos com rigor jurídico, respeito absoluto à legislação e clareza
              em cada etapa do processo. Nosso trabalho começa pela análise técnica
              do crédito e segue com um atendimento humano, responsável e
              comprometido com a realidade de cada cliente.
            </p>
            <p>
              Acreditamos que cada precatório carrega uma história, um tempo e uma
              expectativa. Por isso, nossa atuação é pautada pela segurança
              jurídica, pela transparência total e pelo compromisso de longo prazo,
              oferecendo alternativas claras para quem deseja antecipar valores com
              tranquilidade.
            </p>
            <p className="font-semibold text-comprec-400 text-lg border-l-4 border-comprec-400/30 pl-5 py-2">
              Na COMPREC, não prometemos atalhos. Oferecemos informação, ética e
              confiança, para que cada decisão seja tomada com consciência e
              segurança.
            </p>
          </div>
        </FadeIn>
      </Section>

      {/* Como conduzimos */}
      <Section variant="light" spacing="compact">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <FadeIn direction="left">
            <span className="section-label">Nossa Abordagem</span>
            <h2 className="font-display text-3xl sm:text-4xl text-gray-900 mb-6">
              Como Conduzimos
            </h2>
            <div className="space-y-5 text-gray-600 leading-relaxed">
              <p>
                Cada operação é conduzida com método, responsabilidade e total
                respeito à história de cada cliente. Nosso trabalho começa pela
                escuta atenta, passa por análises técnicas rigorosas e segue até a
                formalização segura do processo.
              </p>
              <p>
                Atuamos com clareza em cada etapa, explicando decisões, prazos e
                condições de forma objetiva. Mais do que conduzir uma operação,
                nosso compromisso é oferecer segurança jurídica, transparência e
                acompanhamento constante, do primeiro contato à conclusão.
              </p>
            </div>
          </FadeIn>

          <FadeIn direction="right" delay={0.1}>
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-forest-900">
              <video
                src="/images/comprecmovie.mp4"
                poster="/images/comprecmovie-poster.jpg"
                controls
                playsInline
                preload="none"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/50 to-transparent pointer-events-none" />
            </div>
          </FadeIn>
        </div>
      </Section>

      {/* Valores — editorial */}
      <Section variant="muted" spacing="compact" glow>
        <SectionHeader
          label="O que nos guia"
          title="Nossos Valores"
          description="Princípios que orientam cada decisão e cada relação que construímos."
        />

        {/* Values list */}
        <div className="divide-y divide-gray-100">
          {valores.map(({ title, desc }, i) => (
            <FadeIn key={title} delay={i * 0.05}>
              <div className="group flex items-center gap-6 sm:gap-10 py-4 transition-colors duration-300 cursor-default">
                {/* Index number */}
                <span
                  className="font-display text-3xl sm:text-4xl leading-none select-none shrink-0 w-10 transition-colors duration-300"
                  style={{ color: 'rgba(72,186,184,0.22)' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>

                {/* Title + mobile desc */}
                <div className="sm:w-48 shrink-0">
                  <h3 className="font-display text-lg sm:text-xl text-gray-900 group-hover:text-comprec-500 transition-colors duration-300">
                    {title}
                  </h3>
                  <p className="sm:hidden text-gray-400 text-xs leading-relaxed mt-0.5">
                    {desc}
                  </p>
                </div>

                {/* Divider line */}
                <div
                  className="hidden sm:block flex-1 h-px"
                  style={{ background: 'linear-gradient(to right, rgba(72,186,184,0.2), transparent)' }}
                />

                {/* Description desktop */}
                <p className="hidden sm:block text-gray-400 text-xs leading-relaxed sm:w-56 shrink-0 group-hover:text-gray-600 transition-colors duration-300">
                  {desc}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </Section>

      <ContactSection />
    </div>
  );
}
