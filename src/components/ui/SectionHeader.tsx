import { cn } from '@/lib/utils';
import { FadeIn } from '@/components/MotionWrapper';

interface SectionHeaderProps {
  label: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  variant?: 'light' | 'dark';
  align?: 'left' | 'center';
  divider?: boolean;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  label,
  title,
  description,
  variant = 'light',
  align = 'left',
  divider = true,
  action,
  className,
}: SectionHeaderProps) {
  const isDark = variant === 'dark';
  const centered = align === 'center';

  return (
    <FadeIn className={cn('mb-12 sm:mb-16', className)}>
      <div
        className={cn(
          'flex flex-col gap-6',
          !centered && 'sm:flex-row sm:items-end sm:justify-between',
          centered && 'items-center text-center',
        )}
      >
        <div className={cn(centered && 'flex flex-col items-center')}>
          {/* Eyebrow */}
          <span
            className={cn(
              'inline-flex items-center gap-2.5 text-[0.65rem] font-bold uppercase tracking-[0.13em] mb-4',
              centered && 'justify-center',
            )}
            style={{ color: isDark ? 'var(--gold-light)' : 'var(--comprec-teal)' }}
          >
            <span className="w-5 h-px shrink-0 opacity-45" style={{ background: 'currentColor' }} />
            {label}
          </span>

          {/* Título */}
          <h2
            className={cn(
              'font-display text-3xl sm:text-4xl lg:text-5xl leading-tight max-w-xl',
              isDark ? 'text-white' : 'text-gray-900',
              centered && 'max-w-2xl',
            )}
          >
            {title}
          </h2>
        </div>

        {/* Descrição lateral OU ação */}
        {action ? (
          action
        ) : description ? (
          <p
            className={cn(
              'text-base leading-relaxed max-w-sm',
              isDark ? 'text-white/50' : 'text-gray-500',
              centered && 'mx-auto',
            )}
          >
            {description}
          </p>
        ) : null}
      </div>

      {divider && (
        <div
          className={cn('mt-8 h-px', centered ? 'w-20 mx-auto' : 'w-full')}
          style={{
            background: centered
              ? 'linear-gradient(to right, transparent, var(--gold), transparent)'
              : 'linear-gradient(to right, var(--gold), rgba(196,151,58,0.1), transparent)',
          }}
        />
      )}
    </FadeIn>
  );
}
