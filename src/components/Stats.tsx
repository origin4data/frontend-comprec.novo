'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Section } from './ui/Section';

const stats = [
  { value: 100, suffix: '+', label: 'Clientes Atendidos', sub: 'em todo o Brasil' },
  { value: 5, prefix: 'R$\u00A0', suffix: 'M+', label: 'Antecipados', sub: 'em precatórios' },
  { value: 98, suffix: '%', label: 'Satisfação', sub: 'dos nossos clientes' },
];

function Counter({
  value,
  prefix = '',
  suffix = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    if (!isInView) return;
    let startTime: number | null = null;
    const duration = 1800;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {prefix}
      {count}
      {suffix}
    </span>
  );
}

export function Stats() {
  return (
    <Section variant="muted" spacing="flush" container={false} className="border-b border-gray-100">
      {/* Subtle top line accent */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(to right, transparent, var(--gold-light), transparent)' }}
      />

      <div className="container-wide">
        <div className="grid grid-cols-1 sm:grid-cols-3">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="relative py-12 px-6 lg:px-10 text-center group"
            >
              {/* Vertical divider except last */}
              {i < stats.length - 1 && (
                <div className="hidden sm:block absolute right-0 top-8 bottom-8 w-px bg-gray-100" />
              )}

              {/* Number */}
              <div
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal mb-1 transition-colors duration-300 group-hover:text-comprec-500"
                style={{ color: 'var(--forest-dark)' }}
              >
                <Counter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </div>

              {/* Label */}
              <p className="text-sm font-bold text-gray-700 mb-0.5">{stat.label}</p>
              <p className="text-xs text-gray-400">{stat.sub}</p>

              {/* Gold dot accent on hover */}
              <motion.div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-px"
                style={{ background: 'var(--gold)' }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
