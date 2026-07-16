'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Shield, FileCheck, CheckCircle, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

const trustSignals = [
  { icon: Shield, label: 'CNPJ Ativo' },
  { icon: FileCheck, label: 'Conformidade LGPD' },
  { icon: CheckCircle, label: 'Análise Jurídica Completa' },
];

export function Hero() {
  // O vídeo toca como intro. Ao terminar, congela no último frame (imagem) e
  // revela o conteúdo do hero (overlay + headline "Antecipe seus Precatórios").
  const [revealed, setRevealed] = useState(false);
  const [ended, setEnded] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // No mobile ou com prefers-reduced-motion, pula o vídeo-intro (não baixa os ~6 MB):
    // mostra direto o último frame (imagem leve) + o conteúdo do hero.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (reduce || isMobile) {
      setEnded(true);
      setRevealed(true);
      return;
    }

    const v = videoRef.current;
    let started = false;
    const onPlaying = () => {
      started = true;
    };
    v?.addEventListener('playing', onPlaying);

    // Se o autoplay for bloqueado (vídeo não começa), revela em ~2.5s.
    const startFallback = setTimeout(() => {
      if (!started) {
        setEnded(true);
        setRevealed(true);
      }
    }, 2500);

    // Rede de segurança: revela mesmo que o evento 'ended' não dispare.
    const hardFallback = setTimeout(() => setRevealed(true), 33000);

    return () => {
      v?.removeEventListener('playing', onPlaying);
      clearTimeout(startFallback);
      clearTimeout(hardFallback);
    };
  }, []);

  const finish = () => {
    setEnded(true);
    setRevealed(true);
  };

  // Som só pode ser ligado após um gesto do usuário (regra de autoplay dos navegadores).
  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const next = !soundOn;
    v.muted = !next;
    if (next) v.play().catch(() => {});
    setSoundOn(next);
  };

  return (
    <section id="hero" className="relative min-h-svh bg-forest-900 overflow-hidden flex items-center">

      {/* ── Vídeo intro (toca uma vez) → último frame congelado ── */}
      {!ended ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          poster="/images/hero-poster.jpg"
          preload="metadata"
          onEnded={finish}
          onError={() => setRevealed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        >
          <source src="/escritorio.mp4" type="video/mp4" />
        </video>
      ) : (
        <Image
          src="/images/hero-endframe.jpg"
          alt=""
          aria-hidden
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      )}

      {/* Blur — entra ao revelar */}
      <motion.div
        initial={false}
        animate={{
          backdropFilter: revealed ? 'blur(7px)' : 'blur(0px)',
          WebkitBackdropFilter: revealed ? 'blur(7px)' : 'blur(0px)',
        }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Overlay verde-escuro */}
      <motion.div
        initial={false}
        animate={{ opacity: revealed ? 1 : 0 }}
        transition={{ duration: 1.2 }}
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'rgba(6,48,42,0.72)' }}
      />

      {/* Dot grid */}
      <motion.div
        initial={false}
        animate={{ opacity: revealed ? 0.4 : 0 }}
        transition={{ duration: 1.2 }}
        className="absolute inset-0 dot-grid pointer-events-none"
      />

      {/* Gradiente radial */}
      <motion.div
        initial={false}
        animate={{ opacity: revealed ? 1 : 0 }}
        transition={{ duration: 1.2 }}
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 100%, rgba(6,48,42,0.6) 0%, transparent 70%)' }}
      />

      {/* Gold vertical accent line */}
      <motion.div
        initial={false}
        animate={{ scaleY: revealed ? 1 : 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-0 top-0 bottom-0 w-px origin-top pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, transparent, rgba(196,151,58,0.35), transparent)' }}
      />

      {/* ── Conteúdo — aparece quando o vídeo termina ── */}
      <div
        className={`relative z-10 w-full flex flex-col items-center text-center px-5 sm:px-8 py-24 ${
          revealed ? '' : 'pointer-events-none'
        }`}
      >
        {/* Badge */}
        <motion.div
          initial={false}
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 16 }}
          transition={{ delay: revealed ? 0.15 : 0, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8"
        >
          <span className="inline-flex items-center gap-3 text-[0.65rem] font-bold uppercase tracking-[0.13em]" style={{ color: 'rgba(196,151,58,0.65)' }}>
            <span className="w-5 h-px shrink-0" style={{ background: 'rgba(196,151,58,0.4)' }} />
            Gestão de Ativos Judiciais
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={false}
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 24 }}
          transition={{ delay: revealed ? 0.25 : 0, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[2.75rem] sm:text-[3.5rem] lg:text-[4.5rem] xl:text-[5.25rem] font-normal leading-[1.04] tracking-tight text-white mb-6"
        >
          Antecipe seus{' '}
          <span className="text-comprec-400">Precatórios</span>
          <br />
          com Segurança
        </motion.h1>

        {/* Gold divider */}
        <motion.div
          initial={false}
          animate={{ scaleX: revealed ? 1 : 0, opacity: revealed ? 1 : 0 }}
          transition={{ delay: revealed ? 0.45 : 0, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-20 h-px mb-7"
          style={{ background: 'linear-gradient(to right, transparent, var(--gold), transparent)' }}
        />

        {/* Description */}
        <motion.p
          initial={false}
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 12 }}
          transition={{ delay: revealed ? 0.35 : 0, duration: 0.7 }}
          className="text-white/65 text-base lg:text-lg leading-relaxed mb-10 max-w-[520px]"
        >
          Especialistas em consultoria e antecipação de precatórios federais,
          estaduais e municipais. Transforme seu direito em liquidez com
          transparência e agilidade jurídica.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={false}
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 16 }}
          transition={{ delay: revealed ? 0.55 : 0, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 mb-12"
        >
          <button
            type="button"
            onClick={() =>
              document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-semibold text-base text-white transition-all duration-300 hover:-translate-y-1"
            style={{
              background: 'var(--comprec-teal)',
              boxShadow: '0 8px 32px rgba(72, 186, 184, 0.3)',
            }}
          >
            Indicar um Processo
            <ArrowRight className="w-4 h-4" />
          </button>
          <Link
            href="/sobre"
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-semibold text-base text-white/75 border border-white/20 transition-all duration-300 hover:border-white/40 hover:text-white hover:-translate-y-1 backdrop-blur-sm"
          >
            Quem Somos
          </Link>
        </motion.div>

        {/* Trust signals */}
        <motion.div
          initial={false}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ delay: revealed ? 0.65 : 0, duration: 0.6 }}
          className="flex flex-wrap justify-center items-center gap-5 text-xs text-white/55"
        >
          {trustSignals.map(({ icon: Icon, label }, i) => (
            <div key={label} className="flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 text-comprec-400/60" strokeWidth={1.5} />
              <span>{label}</span>
              {i < trustSignals.length - 1 && (
                <span className="ml-5 w-px h-3 bg-white/10" />
              )}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <motion.div
        initial={false}
        animate={{ opacity: revealed ? 1 : 0 }}
        transition={{ duration: 1.2 }}
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none z-20"
        style={{ background: 'linear-gradient(to bottom, transparent, rgba(6,48,42,0.9))' }}
      />

      {/* Botão de som — visível enquanto o vídeo toca */}
      {!ended && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? 'Desativar som do vídeo' : 'Ativar som do vídeo'}
          className="absolute bottom-6 left-6 z-30 inline-flex items-center gap-2 pl-3 pr-4 py-2.5 rounded-full bg-black/35 backdrop-blur-md ring-1 ring-white/25 text-white text-sm font-medium hover:bg-black/55 transition-colors"
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          {soundOn ? 'Som ligado' : 'Ativar som'}
        </button>
      )}
    </section>
  );
}
