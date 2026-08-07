'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Send,
  Loader2,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { slidesPublico } from '@/data/slidesPublicos';
import { FadeIn, motion, AnimatePresence } from '@/components/MotionWrapper';
import { Section } from '@/components/ui/Section';
import { trackLead } from '@/lib/analytics';

const schemaParceiro = z.object({
  nome: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres.'),
  email: z.string().email('E-mail inválido.'),
  whatsapp: z.string().refine((val) => {
    const nums = val.replace(/\D/g, '');
    return nums.length === 10 || nums.length === 11;
  }, 'WhatsApp inválido com DDD.'),
  consent: z.boolean().refine((v) => v === true, {
    message: 'É necessário aceitar a Política de Privacidade.',
  }),
});

type FormParceiro = z.infer<typeof schemaParceiro>;

function formatWhatsApp(value: string): string {
  let v = value.replace(/\D/g, '').substring(0, 11);
  if (v.length > 2) v = `(${v.substring(0, 2)}) ${v.substring(2)}`;
  if (v.length > 10) v = `${v.substring(0, 10)}-${v.substring(10)}`;
  else if (v.length > 9) v = `${v.substring(0, 9)}-${v.substring(9)}`;
  return v;
}

const TRUST_ITEMS = [
  'Análise jurídica especializada',
  'Ticket médio elevado',
  'Comissionamento atrativo',
];

export function ParceirosContent() {
  const [activeCard, setActiveCard] = useState(0);
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormParceiro>({
    resolver: zodResolver(schemaParceiro),
    defaultValues: { nome: '', email: '', whatsapp: '', consent: false },
  });

  const onSubmit = async (data: FormParceiro) => {
    setIsLoading(true);
    try {
      // Rota própria: parceiro grava na tabela de parceiros, não na de leads.
      const res = await fetch('/api/parceiros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          perfilInteresse: slidesPublico[activeCard].tituloCompleto,
        }),
      });
      if (!res.ok) {
        const info = await res.json().catch(() => null);
        throw new Error(info?.error ?? '');
      }
      trackLead('parceiros', { perfil: slidesPublico[activeCard].tituloCompleto });
      setSuccess(true);
      reset();
    } catch (err) {
      alert(
        err instanceof Error && err.message
          ? `${err.message} Tente novamente.`
          : 'Erro ao enviar. Tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const activeSlide = slidesPublico[activeCard];

  // Frases da fita/marquee da hero (texto + palavra em destaque)
  const marqueePhrases = [
    { text: 'Venha ser parceiro', accent: 'Comprec' },
    { text: 'Indique precatórios e seja', accent: 'comissionado' },
    { text: 'Comissionamento', accent: 'atrativo' },
    { text: 'Ticket médio', accent: 'elevado' },
    { text: 'Suporte jurídico', accent: 'dedicado' },
    { text: 'Análise jurídica', accent: 'especializada' },
    { text: 'Transparência', accent: 'total' },
  ];

  return (
    <div className="w-full overflow-hidden">

      {/* Hero */}
      <section className="relative overflow-hidden md:min-h-svh" style={{ background: 'var(--surface-muted)' }}>
        {/* Fundo — imagem sutil fundida no tom claro (atrás de todos os elementos) */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <Image
            src="/background/negocio.png"
            alt=""
            aria-hidden
            fill
            sizes="100vw"
            className="object-cover object-center grayscale opacity-[0.14]"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, var(--surface-muted), transparent 24%, transparent 72%, var(--surface-muted))' }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, var(--surface-muted), transparent 26%, transparent 74%, var(--surface-muted))' }}
          />
          <div className="absolute inset-0" style={{ background: 'var(--surface-muted)', opacity: 0.25 }} />
        </div>
        {/* Glows teal sutis */}
        <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-comprec-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-comprec-400/5 rounded-full blur-3xl pointer-events-none" />


        <div className="mx-auto max-w-7xl w-full h-full flex flex-col md:flex-row items-stretch relative z-10 md:min-h-svh">
          {/* Text */}
          <FadeIn
            direction="left"
            className="flex flex-col justify-center w-full md:w-1/2 px-5 sm:px-8 lg:px-14 pt-28 pb-12 sm:pt-32 sm:pb-16 md:py-20 lg:py-24"
          >
            <div className="max-w-xl text-center md:text-left">
              <span className="section-label mb-6 mx-auto md:mx-0">
                Programa de Parceria
              </span>
              <h1 className="font-display text-[2.75rem] sm:text-6xl lg:text-[4rem] xl:text-[4.75rem] text-gray-900 mb-6 leading-[1.03] tracking-tight">
                Indique{' '}
                <span className="font-accent text-comprec-400 text-[0.82em] tracking-tight align-baseline">
                  precatórios
                </span>{' '}
                e seja comissionado.
              </h1>
              <p className="text-gray-500 text-lg lg:text-xl mb-9 leading-relaxed max-w-xl">
                Entre no mercado de precatórios e participe de operações com
                tickets médios elevados, análise jurídica completa e total
                clareza.
              </p>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('formulario-parceiro')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="btn-primary w-fit text-base mx-auto md:mx-0"
              >
                Indicar um Processo
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Trust signals */}
              <div className="mt-10 flex flex-wrap items-center justify-center md:justify-start gap-5 text-xs text-gray-400">
                {TRUST_ITEMS.map((item, i) => (
                  <div key={item} className="flex items-center gap-4">
                    {i > 0 && <div className="w-px h-4 bg-gray-200" />}
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Image — pessoa com backdrop de linhas verdes */}
          <FadeIn
            direction="right"
            delay={0.1}
            className="hidden md:flex w-1/2 items-end justify-center relative"
          >
            {/* Logo Comprec girando à direita, atrás da pessoa (peeking) — sem brilho */}
            <div className="absolute inset-0 pointer-events-none">
              <motion.div
                className="absolute bottom-[42%] right-[-4%] w-[58%] max-w-[430px] aspect-[3/2]"
                animate={{ rotate: [-7, 7] }}
                transition={{ duration: 5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
              >
                <Image
                  src="/images/compreclogosimples.webp"
                  alt="Comprec"
                  fill
                  sizes="400px"
                  className="object-contain"
                  priority
                />
              </motion.div>
            </div>
            {/* Sombra de chão sutil — apoia a pessoa */}
            <div
              className="absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[56%] h-12 rounded-[50%] blur-2xl pointer-events-none"
              style={{ background: 'rgba(6,48,42,0.16)' }}
            />
            <Image
              src="/images/patrick.webp"
              alt="Advogado Parceiro Comprec"
              width={620}
              height={780}
              className="relative z-10 w-auto max-w-[460px] lg:max-w-[560px] xl:max-w-[620px] max-h-[600px] lg:max-h-[74vh] xl:max-h-[80vh] object-contain object-bottom"
              priority
            />
          </FadeIn>
        </div>

        {/* Fita/marquee fixada na base da hero */}
        <div className="absolute bottom-0 inset-x-0 z-20 overflow-hidden bg-forest-900 border-t border-white/10 py-3 sm:py-3.5">
          {/* Fades laterais */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 z-10"
            style={{ background: 'linear-gradient(to right, var(--forest-dark), transparent)' }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 z-10"
            style={{ background: 'linear-gradient(to left, var(--forest-dark), transparent)' }}
          />
          {/* Fio dourado sutil na base */}
          <div
            className="absolute bottom-0 inset-x-0 h-px"
            style={{ background: 'linear-gradient(to right, transparent, var(--gold), transparent)' }}
          />
          <div className="flex w-max animate-marquee">
            {[0, 1].map((half) => (
              <div key={half} className="flex items-center shrink-0" aria-hidden={half === 1}>
                {[...marqueePhrases, ...marqueePhrases].map((p, i) => (
                  <div key={i} className="flex items-center shrink-0 gap-6 sm:gap-8 px-4 sm:px-6">
                    <span className="font-display text-sm sm:text-[0.95rem] uppercase tracking-[0.2em] text-white/80 whitespace-nowrap">
                      {p.text} <span className="text-comprec-400">{p.accent}</span>
                    </span>
                    <Image
                      src="/images/logoWhite.png"
                      alt=""
                      aria-hidden
                      width={24}
                      height={22}
                      className="w-5 sm:w-6 h-auto opacity-90 shrink-0"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimento — advogado parceiro + cliente */}
      <Section
        variant="dark"
        spacing="normal"
        glow
        decoration={
          <>
            {/* Marca d'água — logo Comprec centralizado */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Image
                src="/images/compreclogosimples.webp"
                alt=""
                width={760}
                height={507}
                className="w-[62%] max-w-[600px] h-auto opacity-[0.06]"
              />
            </div>
            {/* Linha dourada no topo */}
            <div
              className="absolute top-0 left-0 right-0 h-px"
              style={{ background: 'linear-gradient(to right, transparent, var(--gold-dark), transparent)' }}
            />
          </>
        }
      >
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Texto */}
          <FadeIn direction="left" className="relative">
            {/* Aspas decorativas */}
            <span
              className="font-display absolute -top-10 -left-3 text-[8rem] leading-none select-none pointer-events-none"
              style={{ color: 'rgba(72,186,184,0.12)' }}
            >
              &ldquo;
            </span>
            <span className="section-label relative" style={{ color: 'var(--gold-light)' }}>
              Depoimento real
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] text-white mb-5 leading-tight relative">
              Confiaram na parceria e{' '}
              <span className="text-comprec-400">anteciparam</span> o precatório.
            </h2>
            <div
              className="w-16 h-px mb-6"
              style={{ background: 'linear-gradient(to right, var(--gold), transparent)' }}
            />
            <p className="text-white/60 text-base lg:text-lg leading-relaxed mb-7 max-w-md">
              Neste depoimento, um advogado parceiro e seu cliente contam como confiaram
              na Comprec para antecipar um precatório — com segurança jurídica,
              transparência e acompanhamento do primeiro contato à conclusão.
            </p>
            <ul className="space-y-3.5 mb-8">
              {[
                'Parceria transparente do início ao fim',
                'Segurança jurídica em cada etapa',
                'Antecipação real, sem burocracia',
              ].map((t) => (
                <li
                  key={t}
                  className="flex items-center gap-3 text-white/80 text-sm border-l border-comprec-400/30 pl-4"
                >
                  <CheckCircle2 className="w-4 h-4 text-comprec-400 shrink-0" strokeWidth={2} />
                  {t}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('formulario-parceiro')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="btn-primary text-base"
            >
              Quero ser parceiro
              <ArrowRight className="w-4 h-4" />
            </button>
          </FadeIn>

          {/* Vídeo vertical */}
          <FadeIn direction="right" delay={0.1} className="relative flex flex-col items-center lg:items-end">
            {/* Glow atrás do vídeo */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full blur-3xl pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(72,186,184,0.22) 0%, transparent 70%)' }}
            />
            <div className="relative w-full max-w-[300px] aspect-[9/16] rounded-[1.75rem] overflow-hidden shadow-2xl ring-1 ring-white/15">
              <video
                controls
                preload="none"
                playsInline
                poster="/images/comprec-advogado-poster.jpg"
                className="absolute inset-0 w-full h-full object-cover"
              >
                <source src="/images/comprec-advogado.mp4" type="video/mp4" />
              </video>
              <div
                className="absolute top-0 inset-x-0 h-px z-10 pointer-events-none"
                style={{ background: 'linear-gradient(to right, transparent, rgba(196,151,58,0.6), transparent)' }}
              />
            </div>
            {/* Legenda */}
            <div className="relative mt-5 flex items-center gap-3 w-full max-w-[300px]">
              <div className="w-10 h-10 flex items-center justify-center shrink-0">
                <Image
                  src="/images/logoWhite.png"
                  alt="Comprec"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-white text-sm font-semibold leading-tight">Cliente + Advogado Parceiro</p>
                <p className="text-white/40 text-xs mt-0.5">Precatório antecipado com a Comprec</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </Section>

      {/* ── Wizard de parceria — 2 passos no mesmo lugar ── */}
      <section id="formulario-parceiro" style={{ background: 'var(--surface-muted)' }}>
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-20 lg:py-28">

          {/* Stepper dinâmico */}
          <FadeIn>
            <div className="flex items-center gap-3 sm:gap-4 max-w-md mx-auto mb-14">
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                    step >= 1 ? 'bg-comprec-400 text-white' : 'border-2 border-gray-300 text-gray-400'
                  }`}
                >
                  {step > 1 ? <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} /> : '1'}
                </span>
                <span
                  className={`text-sm font-semibold hidden sm:inline transition-colors duration-300 ${
                    step >= 1 ? 'text-gray-900' : 'text-gray-400'
                  }`}
                >
                  Selecione seu perfil
                </span>
              </div>
              <div className="flex-1 h-px min-w-[24px] bg-gray-300 relative overflow-hidden">
                <span
                  className="absolute inset-y-0 left-0 bg-comprec-400 transition-all duration-500"
                  style={{ width: step === 2 ? '100%' : '0%' }}
                />
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                    step === 2 ? 'bg-comprec-400 text-white' : 'border-2 border-gray-300 text-gray-400'
                  }`}
                >
                  2
                </span>
                <span
                  className={`text-sm font-semibold hidden sm:inline transition-colors duration-300 ${
                    step === 2 ? 'text-gray-900' : 'text-gray-400'
                  }`}
                >
                  Cadastre-se
                </span>
              </div>
            </div>
          </FadeIn>

          <AnimatePresence mode="wait" initial={false}>
            {step === 1 ? (
              /* ───────── Passo 1 — Escolha do perfil ───────── */
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: -28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -28 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="text-center mb-10">
                  <p className="text-xs font-bold uppercase tracking-[0.13em] text-comprec-500/70 mb-2">Passo 1</p>
                  <h2 className="font-display text-3xl lg:text-[2.5rem] text-gray-900 mb-3 leading-tight">
                    Qual o seu perfil?
                  </h2>
                  <p className="text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
                    Escolha a opção que melhor te representa. O cadastro se ajusta ao perfil selecionado.
                  </p>
                </div>

                {/* Grade de perfis selecionáveis */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  {slidesPublico.map((slide, index) => {
                    const selected = activeCard === index;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActiveCard(index)}
                        aria-pressed={selected}
                        className={`group relative rounded-2xl overflow-hidden text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-comprec-400 ${
                          selected
                            ? 'ring-2 ring-comprec-400 shadow-xl -translate-y-1'
                            : 'ring-1 ring-gray-200 hover:ring-comprec-400/40 hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="relative aspect-[3/4]">
                          <Image
                            src={slide.imagem}
                            alt={slide.tituloCurto}
                            fill
                            sizes="(max-width:1024px) 50vw, 25vw"
                            className={`object-cover object-top transition-all duration-500 ${
                              selected
                                ? 'grayscale-0 scale-105'
                                : 'grayscale brightness-90 group-hover:grayscale-0'
                            }`}
                          />
                          <div
                            className="absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(to top, rgba(6,48,42,0.92) 6%, rgba(6,48,42,0.15) 52%, transparent)',
                            }}
                          />
                          {selected && (
                            <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-comprec-400 flex items-center justify-center shadow-lg">
                              <CheckCircle2 className="w-4 h-4 text-white" strokeWidth={2.5} />
                            </div>
                          )}
                          <h3 className="absolute bottom-0 inset-x-0 p-3 sm:p-4 text-white font-bold text-sm sm:text-base leading-tight drop-shadow">
                            {slide.tituloCompleto}
                          </h3>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Descrição do perfil selecionado + Continuar */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 justify-between rounded-2xl bg-white border border-gray-200 px-6 py-5 shadow-sm">
                  <p className="text-sm text-gray-500 leading-relaxed flex-1 border-l-2 border-comprec-400/40 pl-4">
                    {activeSlide.descricaoCompleta}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="btn-primary shrink-0 w-full sm:w-auto !py-4"
                  >
                    Continuar para o cadastro
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ) : (
              /* ───────── Passo 2 — Cadastro (Mesa Escura) ───────── */
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 28 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="relative rounded-3xl overflow-hidden bg-forest-900 noise-overlay p-7 sm:p-10 lg:p-12 shadow-2xl">
                  <div
                    className="absolute top-0 inset-x-0 h-px"
                    style={{ background: 'linear-gradient(to right, transparent, var(--gold-dark), transparent)' }}
                  />
                  <div
                    className="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(72,186,184,0.14) 0%, transparent 70%)' }}
                  />

                  {/* Marca d'água — logo centralizado */}
                  <Image
                    src="/images/compreclogosimples.webp"
                    alt=""
                    aria-hidden
                    width={720}
                    height={480}
                    priority={false}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-[640px] opacity-[0.05] pointer-events-none select-none"
                  />

                  <div className="relative max-w-lg mx-auto">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 text-white/50 hover:text-white text-sm mb-8 transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" /> Trocar perfil
                    </button>

                    <div className="text-center mb-8">
                      <span className="section-label justify-center" style={{ color: 'var(--gold-light)' }}>
                        Passo 2 · Cadastro
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.5rem] text-white leading-tight">
                        Cadastre-se como{' '}
                        <span
                          className="bg-clip-text text-transparent"
                          style={{ backgroundImage: 'linear-gradient(105deg, var(--comprec-teal) 0%, #ffffff 92%)' }}
                        >
                          parceiro
                        </span>
                      </h2>
                      <div
                        className="w-16 h-px mx-auto mt-5"
                        style={{ background: 'linear-gradient(to right, transparent, var(--gold), transparent)' }}
                      />
                    </div>

                    {activeSlide && (
                      <div className="mb-8 border-l-2 pl-4" style={{ borderColor: 'var(--gold)' }}>
                        <p className="text-[0.65rem] font-bold uppercase tracking-[0.13em] text-comprec-400 mb-0.5">
                          Perfil selecionado
                        </p>
                        <p className="font-bold text-white text-base">{activeSlide.tituloCompleto}</p>
                      </div>
                    )}

                    {success ? (
                      <div className="text-center py-8">
                        <CheckCircle2 className="w-8 h-8 text-comprec-400 mx-auto mb-4" strokeWidth={1.5} />
                        <h3 className="font-display text-2xl text-white mb-2">Solicitação enviada</h3>
                        <p className="text-white/55 text-sm max-w-xs mx-auto mb-6">
                          Nossa equipe especializada em{' '}
                          <strong className="text-white/85">{activeSlide?.tituloCompleto ?? 'Parcerias'}</strong>{' '}
                          entrará em contato em breve.
                        </p>
                        <button onClick={() => setSuccess(false)} className="btn-primary">
                          Enviar outro
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                          <label htmlFor="pf-nome" className="block text-[0.7rem] font-semibold uppercase tracking-wider text-white/60 mb-2">
                            Nome completo
                          </label>
                          <input
                            id="pf-nome"
                            {...register('nome')}
                            disabled={isLoading}
                            placeholder="Seu nome ou do escritório"
                            className="input-field-dark"
                            aria-invalid={errors.nome ? true : undefined}
                            aria-describedby={errors.nome ? 'pf-nome-err' : undefined}
                          />
                          {errors.nome && (
                            <p id="pf-nome-err" className="mt-1.5 text-xs text-red-400">{errors.nome.message}</p>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label htmlFor="pf-email" className="block text-[0.7rem] font-semibold uppercase tracking-wider text-white/60 mb-2">
                              E-mail
                            </label>
                            <input
                              id="pf-email"
                              type="email"
                              {...register('email')}
                              disabled={isLoading}
                              placeholder="email@exemplo.com"
                              className="input-field-dark"
                              aria-invalid={errors.email ? true : undefined}
                              aria-describedby={errors.email ? 'pf-email-err' : undefined}
                            />
                            {errors.email && (
                              <p id="pf-email-err" className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="pf-whatsapp" className="block text-[0.7rem] font-semibold uppercase tracking-wider text-white/60 mb-2">
                              WhatsApp
                            </label>
                            <input
                              id="pf-whatsapp"
                              type="tel"
                              {...register('whatsapp')}
                              disabled={isLoading}
                              placeholder="(00) 00000-0000"
                              onChange={(e) =>
                                setValue('whatsapp', formatWhatsApp(e.target.value), {
                                  shouldValidate: true,
                                })
                              }
                              className="input-field-dark"
                              aria-invalid={errors.whatsapp ? true : undefined}
                              aria-describedby={errors.whatsapp ? 'pf-whatsapp-err' : undefined}
                            />
                            {errors.whatsapp && (
                              <p id="pf-whatsapp-err" className="mt-1.5 text-xs text-red-400">{errors.whatsapp.message}</p>
                            )}
                          </div>
                        </div>
                        {/* Consentimento LGPD */}
                        <div>
                          <label htmlFor="pf-consent" className="flex items-start gap-2.5 text-xs text-white/60 cursor-pointer">
                            <input
                              id="pf-consent"
                              type="checkbox"
                              {...register('consent')}
                              disabled={isLoading}
                              className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/30 bg-transparent text-comprec-400 focus:ring-comprec-400"
                              aria-invalid={errors.consent ? true : undefined}
                              aria-describedby={errors.consent ? 'pf-consent-err' : undefined}
                            />
                            <span>
                              Li e concordo com a{' '}
                              <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="text-comprec-400 underline hover:text-comprec-300">
                                Política de Privacidade
                              </a>{' '}
                              e autorizo o contato.
                            </span>
                          </label>
                          {errors.consent && (
                            <p id="pf-consent-err" className="mt-1.5 text-xs text-red-400">{errors.consent.message}</p>
                          )}
                        </div>
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="btn-primary w-full !py-4 mt-2"
                        >
                          {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          {isLoading ? 'Enviando...' : 'Quero ser Parceiro'}
                        </button>
                        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-white/55 pt-3">
                          {['Comissionamento atrativo', 'Suporte jurídico dedicado', 'Transparência'].map((t, i) => (
                            <div key={t} className="flex items-center gap-2">
                              {i > 0 && <span className="w-px h-3 bg-white/15" />}
                              <ShieldCheck className="w-3.5 h-3.5 text-comprec-400" strokeWidth={1.5} />
                              {t}
                            </div>
                          ))}
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </section>
    </div>
  );
}
