'use client';

import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { perguntasFrequentes } from '@/data/perguntasFrequentes';
import { FadeIn } from './MotionWrapper';
import { Section } from './ui/Section';

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section variant="light" spacing="normal">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-16 lg:gap-24 items-start">

          {/* Left: Sticky header */}
          <FadeIn className="lg:sticky lg:top-32">
            <span className="section-label">FAQ</span>
            <h2 className="font-display text-3xl sm:text-4xl text-gray-900 mb-6 leading-tight">
              Perguntas Frequentes
            </h2>
            <div
              className="w-12 h-px mb-6"
              style={{ background: 'linear-gradient(to right, var(--gold), transparent)' }}
            />
            <p className="text-gray-500 text-base leading-relaxed mb-8">
              Tire suas dúvidas sobre o processo de antecipação de precatórios.
              Nossa equipe também está disponível para atendimento personalizado.
            </p>
            <button
              type="button"
              onClick={() =>
                document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="btn-secondary text-sm !py-3 !px-6"
            >
              Falar com Consultor
            </button>
          </FadeIn>

          {/* Right: Accordion */}
          <div className="space-y-3">
            {perguntasFrequentes.map((item, i) => {
              const isOpen = openIndex === i;
              return (
                <FadeIn key={i} delay={i * 0.04}>
                  <div
                    className="rounded-xl border bg-white transition-all duration-300 overflow-hidden"
                    style={{
                      borderColor: isOpen ? 'rgba(72,186,184,0.3)' : '#e5e7eb',
                      boxShadow: isOpen ? '0 4px 20px rgba(72,186,184,0.08)' : 'none',
                    }}
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      className="w-full px-6 py-5 text-left flex justify-between items-center gap-4"
                    >
                      <span
                        className="font-semibold text-sm sm:text-base leading-relaxed transition-colors"
                        style={{ color: isOpen ? 'var(--forest-dark)' : '#1f2937' }}
                      >
                        {item.pergunta}
                      </span>
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300"
                        style={{
                          background: isOpen ? 'var(--comprec-teal)' : '#f3f4f6',
                          color: isOpen ? 'white' : '#6b7280',
                        }}
                      >
                        {isOpen ? (
                          <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
                        ) : (
                          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <div className="px-6 pb-6">
                            <div
                              className="w-8 h-px mb-4"
                              style={{ background: 'var(--comprec-teal)', opacity: 0.4 }}
                            />
                            <p className="text-gray-500 leading-relaxed text-sm">
                              {item.resposta}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </FadeIn>
              );
            })}
          </div>

        </div>
    </Section>
  );
}
