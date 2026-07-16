import { cn } from '@/lib/utils';

type Variant = 'light' | 'muted' | 'dark';
type Spacing = 'normal' | 'compact' | 'flush';

interface SectionProps {
  id?: string;
  variant?: Variant;
  spacing?: Spacing;
  first?: boolean;
  glow?: boolean;
  grid?: boolean;
  decoration?: React.ReactNode;
  container?: boolean;
  className?: string;
  children: React.ReactNode;
}

const variantClass: Record<Variant, string> = {
  light: 'bg-white text-gray-900',
  muted: 'text-gray-900',
  dark: 'bg-forest-900 text-white noise-overlay',
};

// Valores espelham .section-padding / .section-padding-sm de globals.css.
const spacingClass: Record<Spacing, string> = {
  normal: 'section-padding',
  compact: 'section-padding-sm',
  flush: '',
};
const firstBottom: Record<Spacing, string> = {
  normal: 'pb-20 sm:pb-24 lg:pb-28',
  compact: 'pb-14 sm:pb-16 lg:pb-20',
  flush: '',
};

function SectionGlow() {
  return (
    <>
      <div
        className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(72,186,184,0.06) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(196,151,58,0.04) 0%, transparent 70%)' }}
      />
    </>
  );
}

export function Section({
  id,
  variant = 'light',
  spacing = 'normal',
  first = false,
  glow = false,
  grid = false,
  decoration,
  container = true,
  className,
  children,
}: SectionProps) {
  // first=true: top vem de .section-first; bottom espelha o spacing escolhido.
  const paddingClass = first
    ? cn('section-first', firstBottom[spacing])
    : spacingClass[spacing];

  return (
    <section
      id={id}
      className={cn('relative overflow-hidden', variantClass[variant], paddingClass, className)}
      style={variant === 'muted' ? { background: 'var(--surface-muted)' } : undefined}
    >
      {glow && <SectionGlow />}
      {grid && <div className="absolute inset-0 line-grid pointer-events-none" />}
      {decoration}
      {container ? (
        <div className="container-wide relative z-10">{children}</div>
      ) : (
        children
      )}
    </section>
  );
}
