# Consistência Visual e Sistema de Layout — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Padronizar a organização visual do site Comprec introduzindo um sistema de layout único (`<Section>` + `<SectionHeader>` + tokens de ritmo), corrigindo o header fixo e normalizando todas as páginas, com um único ganho de performance (LCP do hero) sem alterar o visual.

**Architecture:** Dois componentes de UI compartilhados (`Section`, `SectionHeader`) tornam-se a fonte única de espaçamento, fundo e cabeçalho de todas as sections. `globals.css` define os tokens de ritmo e 3 superfícies. O header passa a ser sólido nas páginas internas. Cada página migra para os componentes, mantendo comportamento e animações intactos.

**Tech Stack:** Next.js 14 (App Router), TypeScript, TailwindCSS, Framer Motion, lucide-react. Helper `cn()` em `src/lib/utils.ts` (clsx + tailwind-merge).

## Global Constraints

- **Sem novas dependências.** Usar apenas o que já está em `package.json`.
- **Sem framework de testes no repo.** Gate automático de cada tarefa = `npm run build` **e** `npm run lint` sem erros novos. Verificação de aparência = visual no `npm run dev`.
- **Não** alterar copy, cores da marca, tipografia, `src/data/`, rotas de API, SEO/JSON-LD.
- **Não** substituir Framer Motion nem converter client→server.
- **Não** alterar o reveal visível do hero (~5s) para o usuário sem `prefers-reduced-motion`.
- Ritmo vertical aprovado = **médio**: `.section-padding` → `py-20 sm:py-24 lg:py-28`.
- Superfícies: `--surface-light` `#ffffff` · `--surface-muted` `#F5F3EE` · `--surface-dark` `#06302a`.
- Altura do header = `h-[4.25rem]` (68px). Offset de topo padrão `.section-first` = `pt-28 sm:pt-32`.
- Todos os commits terminam com o trailer `Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>`.
- Trabalhar na branch `feat/consistencia-visual-layout` (já criada). Nada é enviado a remoto.

---

### Task 1: Tokens de ritmo e superfícies (`globals.css`)

**Files:**
- Modify: `src/app/globals.css` (`:root` ~L27-76 e `.section-padding`/`.section-padding-sm` ~L151-159)

**Interfaces:**
- Produces (CSS): classes `.section-padding`, `.section-padding-sm`, `.section-first`; variáveis `--surface-light`, `--surface-muted`, `--surface-dark`.

- [ ] **Step 1: Adicionar variáveis de superfície ao `:root`**

Em `src/app/globals.css`, dentro de `@layer base { :root { ... } }`, logo após o bloco `/* Neutrals */` (após `--gray-900`), inserir:

```css
    /* Surfaces (fonte única de fundo de section) */
    --surface-light: #ffffff;
    --surface-muted: #F5F3EE;
    --surface-dark: #06302a;
```

- [ ] **Step 2: Atualizar os tokens de spacing e adicionar `.section-first`**

Substituir o bloco `/* ─── Section Spacing ─── */` (as regras `.section-padding` e `.section-padding-sm`) por:

```css
  /* ─── Section Spacing ─── */
  .section-padding {
    @apply py-20 sm:py-24 lg:py-28;
  }

  .section-padding-sm {
    @apply py-14 sm:py-16 lg:py-20;
  }

  /* Offset de topo para a 1ª section de páginas internas (limpa o header fixo de 68px) */
  .section-first {
    @apply pt-28 sm:pt-32;
  }
```

- [ ] **Step 3: Build + lint**

Run: `npm run build && npm run lint`
Expected: Sem erros. (A home ainda usa `.section-padding`; só o valor mudou — build passa.)

- [ ] **Step 4: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: tokens de ritmo médio e superfícies em globals.css"
```

---

### Task 2: Componente `<Section>`

**Files:**
- Create: `src/components/ui/Section.tsx`

**Interfaces:**
- Consumes: `cn` de `@/lib/utils`.
- Produces: `Section` (named export) com props:
  `{ id?: string; variant?: 'light'|'muted'|'dark'; spacing?: 'normal'|'compact'|'flush'; first?: boolean; glow?: boolean; grid?: boolean; decoration?: React.ReactNode; container?: boolean; className?: string; children: React.ReactNode }`.
  Defaults: `variant='light'`, `spacing='normal'`, `first=false`, `glow=false`, `grid=false`, `container=true`.

> Refinamento do spec (§4.3): o `decor?: 'none'|'glow'|'grid'` do spec foi trocado por dois booleans `glow`/`grid` (padronizados) mais um slot `decoration` (camadas full-bleed bespoke). Motivo: com `container=true` o Section embrulha os filhos em `.container-wide`; decorações absolutas precisam ser renderizadas **fora** desse wrapper para ficarem full-bleed. O slot `decoration` resolve isso.

- [ ] **Step 1: Criar o componente**

Criar `src/components/ui/Section.tsx` com:

```tsx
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

// Valores devem espelhar .section-padding / .section-padding-sm de globals.css (Task 1).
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
```

- [ ] **Step 2: Build + lint**

Run: `npm run build && npm run lint`
Expected: Sem erros (componente ainda não usado — apenas compila).

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/Section.tsx
git commit -m "feat: componente Section (fundo/ritmo/decor/container unificados)"
```

---

### Task 3: Componente `<SectionHeader>`

**Files:**
- Create: `src/components/ui/SectionHeader.tsx`

**Interfaces:**
- Consumes: `cn` de `@/lib/utils`; `FadeIn` de `@/components/MotionWrapper`.
- Produces: `SectionHeader` (named export) com props:
  `{ label: string; title: React.ReactNode; description?: React.ReactNode; variant?: 'light'|'dark'; align?: 'left'|'center'; divider?: boolean; action?: React.ReactNode; className?: string }`.
  Defaults: `variant='light'`, `align='left'`, `divider=true`.

- [ ] **Step 1: Criar o componente**

Criar `src/components/ui/SectionHeader.tsx` com:

```tsx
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
            <span
              className="w-5 h-px shrink-0 opacity-45"
              style={{ background: 'currentColor' }}
            />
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
```

- [ ] **Step 2: Build + lint**

Run: `npm run build && npm run lint`
Expected: Sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/SectionHeader.tsx
git commit -m "feat: componente SectionHeader (eyebrow/título/divisor/ação unificados)"
```

---

### Task 4: Arquitetura do Header (sólido nas internas) + remover hack do gradiente

**Files:**
- Modify: `src/components/Header.tsx:36-42` (classe do `<header>`)
- Modify: `src/app/layout.tsx:131-137` (remover `<div>` do gradiente fixo)

**Interfaces:**
- Consumes: `usePathname` (já importado em Header).
- Produces: header transparente só em `/` no topo; sólido nas demais.

- [ ] **Step 1: Tornar o header sólido fora da home**

Em `src/components/Header.tsx`, `pathname` já existe (L13). Logo após os hooks de estado, adicionar a derivação e usá-la na classe. Trocar o bloco do `<header>` (L36-42) por:

```tsx
      <header
        className={`fixed top-0 left-0 right-0 w-full z-40 transition-all duration-500 ${
          scrolled || pathname !== '/'
            ? 'bg-forest-900/85 backdrop-blur-md border-b border-white/10'
            : 'bg-transparent'
        }`}
      >
```

- [ ] **Step 2: Remover o gradiente fixo `h-28` do layout**

Em `src/app/layout.tsx`, apagar o `<div>` do comentário "Gradiente fixo no topo..." (L131-137 aproximadamente):

```tsx
        {/* Gradiente fixo no topo para garantir leitura do texto branco da header em páginas claras */}
        <div
          className="fixed top-0 left-0 right-0 h-28 pointer-events-none z-30"
          style={{ background: 'linear-gradient(to bottom, rgba(6,48,42,0.55) 0%, transparent 100%)' }}
        />
```

Deixar apenas `<Header />` / `<main>` / `<Footer />` dentro do `<body>`.

- [ ] **Step 3: Build + lint**

Run: `npm run build && npm run lint`
Expected: Sem erros.

- [ ] **Step 4: Verificação visual**

Run: `npm run dev` → abrir `http://localhost:3000`.
Expected:
- Home no topo: header transparente sobre o vídeo (inalterado). Ao rolar: fica sólido.
- `/sobre`, `/blog`, `/parceiros`, `/contato`, `/privacidade`: header **sólido** já no topo, sem "mancha" de gradiente escuro sobre o conteúdo claro.

- [ ] **Step 5: Commit**

```bash
git add src/components/Header.tsx src/app/layout.tsx
git commit -m "fix: header sólido nas páginas internas e remoção do gradiente fixo do topo"
```

---

### Task 5: Refatorar `ContactSection` (dependência compartilhada) para `<Section>`/`<SectionHeader>`

**Files:**
- Modify: `src/components/ContactSection.tsx`

**Interfaces:**
- Consumes: `Section` (Task 2), `SectionHeader` (Task 3).
- Produces: `ContactSection` visualmente idêntica, sem camadas decorativas inline duplicadas. Mantém `id="contato"`. Usada por home, `/sobre` (AboutContent) e `/contato`.

Nota: `ContactSection` NÃO é a 1ª section de nenhuma página após esta migração (em `/contato` haverá um cabeçalho de página acima — Task 10). Portanto **não** usa `first`.

- [ ] **Step 1: Substituir o wrapper `<section>` + decorações por `<Section>`**

Trocar a abertura (L28-52) — do `<section id="contato" ...>` até o `<div className="container-wide relative z-10">` inclusive as camadas `line-grid`, os dois glows e a `Gold top line` — por um `<Section>` com `grid` padrão e as decorações bespoke (glows específicos maiores + gold top line) no slot `decoration`:

```tsx
    <Section
      id="contato"
      variant="dark"
      spacing="normal"
      grid
      decoration={
        <>
          <div
            className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(72,186,184,0.07) 0%, transparent 70%)' }}
          />
          <div
            className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(196,151,58,0.04) 0%, transparent 70%)' }}
          />
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(to right, transparent, var(--gold-dark), transparent)' }}
          />
        </>
      }
    >
```

Como `<Section>` já injeta `container-wide relative z-10` ao redor dos filhos, remover o `<div className="container-wide relative z-10">` original. O conteúdo interno (`<div className="grid lg:grid-cols-2 ...">`) passa a ser filho direto.

- [ ] **Step 2: Fechar com `</Section>`**

No fim do componente, trocar o `</div>` do container e o `</section>` finais por um único `</Section>`.

- [ ] **Step 3: Manter o cabeçalho embutido na coluna**

O bloco eyebrow + `<h2>Fale com Nossos Consultores</h2>` + divisor + `<p>` (L58-73) fica dentro da coluna esquerda. **Não** trocar por `<SectionHeader>` (é layout de 2 colunas com cabeçalho na coluna). Deixar como está. (Sem mudança visual.)

- [ ] **Step 4: Ajustar import**

Adicionar no topo: `import { Section } from './ui/Section';`

- [ ] **Step 5: Build + lint + visual**

Run: `npm run build && npm run lint`
Expected: Sem erros.
Visual (`npm run dev` na home, seção "Fale com Nossos Consultores"): idêntica à anterior (fundo escuro, glows, formulário branco à direita).

- [ ] **Step 6: Commit**

```bash
git add src/components/ContactSection.tsx
git commit -m "refactor: ContactSection usa <Section> (remove decoração duplicada)"
```

---

### Task 6: Home — corrigir `Stats` e migrar sections restantes + `page.tsx`

**Files:**
- Modify: `src/components/Stats.tsx`
- Modify: `src/components/Benefits.tsx`
- Modify: `src/components/HowItWorks.tsx`
- Modify: `src/components/Testimonials.tsx`
- Modify: `src/components/FAQ.tsx`
- Modify: `src/app/page.tsx` (conferência da ordem/fundos)

**Interfaces:**
- Consumes: `Section` (Task 2), `SectionHeader` (Task 3).
- Produces: sections da home com ritmo e cabeçalho unificados; `Stats` com respiro (`variant='muted'`, `spacing='compact'`).

Alternância de fundo alvo (Task cobre a ordem existente em `page.tsx`):
`Hero(dark) → Stats(muted) → Benefits(dark) → HowItWorks(light) → Testimonials(muted) → Contact(dark) → FAQ(light)`.

- [ ] **Step 1: `Stats` — dar respiro e fundo muted**

Em `src/components/Stats.tsx`, trocar o `<section className="relative bg-white border-b border-gray-100 overflow-hidden">` por um `<Section variant="muted" spacing="compact" container={false}>` mantendo a top-line dourada e o `container-wide` interno. Concretamente, substituir a abertura por:

```tsx
    <Section variant="muted" spacing="compact" container={false} className="border-b border-gray-100">
      {/* Subtle top line accent */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(to right, transparent, var(--gold-light), transparent)' }}
      />
      <div className="container-wide">
```

E fechar trocando `</section>` final por `</div>\n    </Section>` (o `</div>` fecha o `container-wide`). Adicionar `import { Section } from './ui/Section';`. Remover o `py-12` interno das células? Não — o `py-12` das células dá a altura dos números; manter. O `spacing='compact'` adiciona o respiro externo que faltava. Remover `bg-white` (agora vem do Section).

- [ ] **Step 2: `Benefits` — migrar para `<Section>` + `<SectionHeader>`**

Em `src/components/Benefits.tsx`:
- Trocar `<section className="relative section-padding bg-forest-900 overflow-hidden noise-overlay">` + as camadas `line-grid` e os 2 glows + `<div className="container-wide relative z-10">` por:
  ```tsx
      <Section variant="dark" spacing="normal" grid glow>
  ```
  Os booleans `grid` e `glow` do Section já injetam o `line-grid` e os glows teal/gold padronizados. **Remover** as camadas inline: a `line-grid` e os 2 glows bespoke (os padrões do Section os substituem; o deslocamento de posição do glow é imperceptível a 4-6% de opacidade). O conteúdo interno vira filho direto do `<Section>` (sem o `<div className="container-wide relative z-10">`).
- Substituir o bloco `<FadeIn className="mb-16 sm:mb-24">...</FadeIn>` (o header com eyebrow "Nossos Valores" + h2 + `<p>` + divisor) por:
  ```tsx
        <SectionHeader
          variant="dark"
          label="Nossos Valores"
          title="Os pilares que sustentam cada operação"
          description="Cada processo conduzido com clareza, rigor jurídico e respeito à história de cada cliente."
        />
  ```
- Fechar com `</Section>`. Imports: `import { Section } from './ui/Section';` e `import { SectionHeader } from './ui/SectionHeader';`.

- [ ] **Step 3: `HowItWorks` — migrar**

Em `src/components/HowItWorks.tsx`:
- Trocar `<section className="section-padding overflow-hidden" style={{ background: 'var(--off-white)' }}>` + `<div className="container-wide">` por `<Section variant="light" spacing="normal">`.
- Substituir o `<motion.div ... className="mb-16 sm:mb-24">` do header (eyebrow "Como Funciona" + h2 + p) por:
  ```tsx
        <SectionHeader
          label="Como Funciona"
          title="Três passos para antecipar seu precatório"
          description="Um processo simples, transparente e acompanhado por especialistas do início ao fim."
        />
  ```
- Manter o grid de steps e o CTA. Fechar `</Section>`. Adicionar imports de Section e SectionHeader.

- [ ] **Step 4: `Testimonials` — migrar (com `action` = setas)**

Em `src/components/Testimonials.tsx`:
- Trocar `<section className="section-padding bg-white overflow-hidden">` + `<div className="container-wide">` por `<Section variant="muted" spacing="normal">`.
- Substituir o `<FadeIn className="mb-16 sm:mb-20">...</FadeIn>` (header com eyebrow + h2 + setas desktop + divisor) por:
  ```tsx
        <SectionHeader
          label="Depoimentos"
          title="O que nossos clientes dizem"
          action={
            <div className="hidden md:flex items-center gap-3">
              {/* mover aqui os dois <button> de prev/next existentes */}
            </div>
          }
        />
  ```
  Mover os dois botões `prev`/`next` (desktop) para dentro do `action`. Fechar `</Section>`. Imports adicionados.

- [ ] **Step 5: `FAQ` — migrar**

Em `src/components/FAQ.tsx`:
- Trocar `<section className="section-padding" style={{ background: 'var(--off-white)' }}>` + `<div className="container-wide">` por `<Section variant="light" spacing="normal">`.
- O FAQ tem layout de 2 colunas com o cabeçalho na coluna esquerda sticky — **manter** esse cabeçalho como está (não usar `SectionHeader`, é um caso de coluna sticky). Só trocar o wrapper de section. Fechar `</Section>`.

- [ ] **Step 6: Conferir `page.tsx`**

Em `src/app/page.tsx`, a ordem `Hero, Stats, Benefits, HowItWorks, Testimonials, ContactSection, FAQ` permanece. Nenhuma mudança de código necessária além de confirmar que compila. O `<div className="w-full overflow-x-hidden">` permanece.

- [ ] **Step 7: Build + lint + visual**

Run: `npm run build && npm run lint`
Expected: Sem erros.
Visual (`npm run dev`, home): transição hero→stats sem "buraco"; ritmo uniforme entre todas as sections; alternância de fundo conforme o alvo; setas do Testimonials funcionam; FAQ abre/fecha.

- [ ] **Step 8: Commit**

```bash
git add src/components/Stats.tsx src/components/Benefits.tsx src/components/HowItWorks.tsx src/components/Testimonials.tsx src/components/FAQ.tsx src/app/page.tsx
git commit -m "refactor: home usa Section/SectionHeader e Stats ganha respiro"
```

---

### Task 7: `/sobre` (`AboutContent`)

**Files:**
- Modify: `src/app/sobre/AboutContent.tsx`

**Interfaces:**
- Consumes: `Section`, `SectionHeader`, `ContactSection` (já importado), `LazyVideo` (já importado).

- [ ] **Step 1: Intro como `<Section first>`**

Trocar `<section className="section-padding bg-[#FAFBFC] relative overflow-hidden">` + os 2 glows + `<div className="container-wide relative z-10">` por:

```tsx
      <Section first variant="muted" spacing="normal" glow>
```

Mover o conteúdo (eyebrow "Sobre a Comprec" + `<h1>Quem Somos</h1>` + parágrafos) para filho direto. Como é um `<h1>` (não `<h2>`), **não** usar `SectionHeader` aqui — manter o markup do título centralizado existente. Fechar `</Section>`.

- [ ] **Step 2: "Como Conduzimos" → `<Section>`**

Trocar `<section className="section-padding-sm bg-white">` + `<div className="container-wide">` por `<Section variant="light" spacing="compact">`. Substituir o eyebrow+h2 da coluna esquerda por `<SectionHeader>` **não** se aplica (layout 2 colunas com texto+vídeo) — manter o cabeçalho inline da coluna. Só trocar o wrapper. Fechar `</Section>`.

- [ ] **Step 3: "Valores" → `<Section>`**

Trocar `<section className="relative overflow-hidden" style={{ background: '#EFF8F7' }}>` (tom quase-branco fora do padrão) + o glow + `<div className="relative z-10 container-wide py-14 lg:py-20">` por:

```tsx
      <Section variant="muted" spacing="compact" glow>
```

Consolida `#EFF8F7` → `muted`. Manter a lista de valores. O cabeçalho "O que nos guia / Nossos Valores" pode virar `<SectionHeader label="O que nos guia" title="Nossos Valores" description="Princípios que orientam cada decisão e cada relação que construímos." />`. Fechar `</Section>`.

- [ ] **Step 4: `ContactSection` no fim permanece.** Adicionar imports de Section/SectionHeader.

- [ ] **Step 5: Build + lint + visual**

Run: `npm run build && npm run lint`
Expected: Sem erros.
Visual (`/sobre`): começa abaixo do header sólido com o mesmo offset das outras páginas; 1 só tom off-white; ritmo consistente.

- [ ] **Step 6: Commit**

```bash
git add src/app/sobre/AboutContent.tsx
git commit -m "refactor: /sobre usa Section/SectionHeader e offset de topo padrão"
```

---

### Task 8: `/parceiros` (`ParceirosContent`)

**Files:**
- Modify: `src/app/parceiros/ParceirosContent.tsx`

**Interfaces:**
- Consumes: `Section`, `SectionHeader`. Preserva react-hook-form/zod, acordeão e estados.

- [ ] **Step 1: Hero recebe offset de topo**

O hero (L80) usa `bg-[#FAFBFC] md:min-h-[560px]` com padding manual `pt-28 pb-12 sm:pt-20...`. **Não** envolver em `<Section>` (é um layout split 2-colunas full-bleed com imagem). Em vez disso, garantir o offset padrão trocando o `pt-28` do bloco de texto (L104) para usar a mesma folga do header: manter `pt-28 sm:pt-32` no mobile/topo. Concretamente, na `FadeIn` do texto, trocar `pt-28 pb-12 sm:pt-20 sm:pb-16` por `pt-28 pb-12 sm:pt-32 sm:pb-16 md:py-16 lg:py-20`. Consolidar `#FAFBFC` → manter (é o hero claro; aceitável como `muted` visual, mas por ser full-bleed com imagem, manter o `bg-[#FAFBFC]` inline aqui).

- [ ] **Step 2: Section do formulário — normalizar cabeçalhos dos passos**

A section `id="formulario-parceiro"` (L164) usa `bg-[#F7F9F9]` (fora do padrão) e `max-w-5xl`. Trocar `bg-[#F7F9F9]` por `style={{ background: 'var(--surface-muted)' }}` para consolidar o tom. Manter `max-w-5xl` (largura de leitura intencional do formulário). Os cabeçalhos "Passo 1/Passo 2" são padrões próprios (número + label + h2) — mantê-los como estão (não são o eyebrow padrão). Sem `SectionHeader` aqui.

- [ ] **Step 3: Build + lint + visual**

Run: `npm run build && npm run lint`
Expected: Sem erros.
Visual (`/parceiros`): hero começa com folga correta abaixo do header sólido; fundo do formulário consolidado; acordeão e envio do formulário funcionam.

- [ ] **Step 4: Commit**

```bash
git add src/app/parceiros/ParceirosContent.tsx
git commit -m "refactor: /parceiros offset de topo e consolidação de tom de fundo"
```

---

### Task 9: `/blog` (`BlogContent`)

**Files:**
- Modify: `src/app/blog/BlogContent.tsx`

**Interfaces:**
- Consumes: `Section`, `SectionHeader`. Preserva fetch client, modal e `StaggerContainer`.

- [ ] **Step 1: Hero → `<Section first>`**

Trocar `<section className="pt-28 pb-14 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-24 bg-[#FAFBFC] relative overflow-hidden border-b border-gray-100">` + glow + `<div className="container-wide relative z-10 text-center">` por:

```tsx
      <Section first variant="muted" spacing="compact" glow className="border-b border-gray-100">
        <div className="text-center">
```

Manter o eyebrow + `<h1>` + `<p>` (é `<h1>`, mantém markup). Fechar o `<div>` extra e `</Section>`.

- [ ] **Step 2: "Notícias COMPREC" → `<Section>`**

Trocar `<section className="bg-white py-16 sm:py-20">` + `<div className="container-wide">` por `<Section variant="light" spacing="compact">`. Substituir o `<FadeIn className="mb-6 sm:mb-10 pb-5 border-b border-gray-100">` (eyebrow "Institucional" + h2) por `<SectionHeader label="Institucional" title="Notícias COMPREC" divider={false} className="mb-6 sm:mb-10 pb-5 border-b border-gray-100" />`. Manter featured + grid. Fechar `</Section>`.

- [ ] **Step 3: "Mercado de Precatórios" → `<Section>`**

Trocar `<section className="bg-[#FAFBFC] py-16 sm:py-20 overflow-hidden">` + `<div className="container-wide">` por `<Section variant="muted" spacing="compact">`. Substituir o header (eyebrow "Externo" + h2) por `<SectionHeader label="Externo" title="Mercado de Precatórios" divider={false} className="mb-6 sm:mb-10 pb-5 border-b border-gray-200" />`. Manter loading + grid. Fechar `</Section>`.

- [ ] **Step 4: Imports + Build + lint + visual**

Adicionar imports de Section/SectionHeader.
Run: `npm run build && npm run lint`
Expected: Sem erros.
Visual (`/blog`): hero com offset padrão (sem o `pt-40` exagerado); ritmo consistente entre as 3 sections; modal de artigo abre; feed externo carrega/fallback.

- [ ] **Step 5: Commit**

```bash
git add src/app/blog/BlogContent.tsx
git commit -m "refactor: /blog usa Section/SectionHeader e offset de topo padrão"
```

---

### Task 10: `/contato` (cabeçalho de página) + `/privacidade` + `not-found`

**Files:**
- Modify: `src/app/contato/page.tsx`
- Modify: `src/app/privacidade/PrivacyContent.tsx`
- Modify: `src/app/not-found.tsx`

**Interfaces:**
- Consumes: `Section`, `SectionHeader`, `ContactSection` (já importado em contato).

- [ ] **Step 1: `/contato` ganha cabeçalho de página**

Em `src/app/contato/page.tsx`, dentro do `<div className="w-full">`, antes de `<ContactSection />`, inserir um cabeçalho escuro curto para a página não ficar "vazia":

```tsx
      <div className="w-full">
        <Section first variant="dark" spacing="compact" glow>
          <div className="text-center max-w-2xl mx-auto">
            <span
              className="inline-flex items-center justify-center gap-2.5 text-[0.65rem] font-bold uppercase tracking-[0.13em] mb-4"
              style={{ color: 'var(--gold-light)' }}
            >
              <span className="w-5 h-px opacity-45" style={{ background: 'currentColor' }} />
              Atendimento Especializado
            </span>
            <h1 className="font-display text-4xl sm:text-5xl text-white mb-4">
              Fale com Nossos Consultores
            </h1>
            <p className="text-white/55 text-base sm:text-lg leading-relaxed">
              Tire suas dúvidas sobre antecipação de precatórios. Resposta em até 24 horas úteis, sem compromisso.
            </p>
          </div>
        </Section>
        <ContactSection />
      </div>
```

Adicionar `import { Section } from '@/components/ui/Section';`. Como o cabeçalho (dark) e a ContactSection (dark) são ambos escuros e adjacentes, a emenda fica contínua.

- [ ] **Step 2: `/privacidade` — normalizar topo**

Em `src/app/privacidade/PrivacyContent.tsx`, trocar `<section className="pt-24 pb-20 sm:pt-32 sm:pb-28 bg-forest-900 relative overflow-hidden noise-overlay">` por `<Section first variant="dark" spacing="compact" glow container={false}>` mantendo o glow específico e o `<div className="max-w-3xl mx-auto px-5 sm:px-8 relative z-10 text-center">` interno. Fechar `</Section>`. O card branco sobreposto (`-mt-10 sm:-mt-14`) e o restante permanecem. Adicionar import de Section.

- [ ] **Step 3: `not-found` — garantir folga do header**

Em `src/app/not-found.tsx`, trocar `min-h-[60vh]` por `min-h-[70vh] pt-28` para garantir que o 404 não encoste no header sólido. (Mudança mínima.)

- [ ] **Step 4: Build + lint + visual**

Run: `npm run build && npm run lint`
Expected: Sem erros.
Visual:
- `/contato`: agora tem título de página + formulário; não parece vazia; sem sobreposição do header.
- `/privacidade`: topo com offset padrão; card branco continua sobreposto corretamente.
- `/nao-existe` (404): centralizado, sem encostar no header.

- [ ] **Step 5: Commit**

```bash
git add src/app/contato/page.tsx src/app/privacidade/PrivacyContent.tsx src/app/not-found.tsx
git commit -m "feat: cabeçalho de página em /contato; normaliza topo de /privacidade e 404"
```

---

### Task 11: Hero — LCP (poster + `prefers-reduced-motion`)

**Files:**
- Modify: `src/components/Hero.tsx`
- Create: `public/images/hero-poster.jpg` (gerado do vídeo)

**Interfaces:**
- Consumes: nada novo. Preserva o reveal de ~5s para usuários sem `prefers-reduced-motion`.

- [ ] **Step 1: Gerar o poster do 1º frame do vídeo**

Tentar (na raiz do projeto):

```bash
ffmpeg -y -i public/images/comprec.mp4 -vf "select=eq(n\,0)" -frames:v 1 -q:v 3 public/images/hero-poster.jpg
```

Se `ffmpeg` não estiver disponível, criar `public/images/hero-poster.jpg` copiando um frame/imagem de marca escura existente (ex.: reutilizar um still coerente com o vídeo, fundo forest). Registrar no commit qual origem foi usada.

- [ ] **Step 2: Adicionar `poster` ao `<video>`**

Em `src/components/Hero.tsx`, no `<video>` (L18-26), adicionar `poster="/images/hero-poster.jpg"` e `preload="metadata"`:

```tsx
      <video
        autoPlay
        muted
        loop
        playsInline
        poster="/images/hero-poster.jpg"
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover object-center"
      >
        <source src="/images/comprec.mp4" type="video/mp4" />
      </video>
```

- [ ] **Step 3: Respeitar `prefers-reduced-motion` no reveal**

No topo do componente `Hero` (é `'use client'`), derivar uma flag e usá-la para zerar os delays quando o usuário pediu menos movimento. Adicionar hook:

```tsx
import { useEffect, useState } from 'react';
// ...
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const d = (base: number) => (reduceMotion ? 0 : base);
```

Depois, em cada `transition={{ delay: X, ... }}` dos blocos do hero (overlay, blur, dot-grid, gradiente, badge, headline, divisor, descrição, CTAs, trust), trocar o número literal por `d(X)` (ex.: `delay: 4.5` → `delay: d(4.5)`, `delay: 5.15` → `delay: d(5.15)`). Assim, com reduced-motion, todo o conteúdo aparece imediatamente; sem a preferência, o reveal é idêntico ao atual.

- [ ] **Step 4: Build + lint + visual**

Run: `npm run build && npm run lint`
Expected: Sem erros.
Visual:
- Carregar a home com throttling de rede: o **poster** aparece imediatamente (sem tela preta), o vídeo entra por cima; o reveal de texto aos ~5s permanece igual.
- Emular `prefers-reduced-motion: reduce` (DevTools → Rendering): o conteúdo do hero aparece na hora, sem esperar 5s.

- [ ] **Step 5: Commit**

```bash
git add src/components/Hero.tsx public/images/hero-poster.jpg
git commit -m "perf: poster no hero (LCP) e respeito a prefers-reduced-motion"
```

---

### Task 12: Verificação final (build/lint + matriz visual)

**Files:** nenhum (verificação).

- [ ] **Step 1: Build e lint completos**

Run: `npm run build && npm run lint`
Expected: Ambos sem erros.

- [ ] **Step 2: Matriz visual no dev**

Run: `npm run dev`. Conferir em 1920×1080 e 1440×900, e mobile 375px:

| Página | Checar |
|---|---|
| `/` | hero→stats sem buraco; ritmo uniforme; alternância de fundo; setas depoimentos; FAQ |
| `/sobre` | offset de topo padrão; 1 tom off-white; ContactSection ok |
| `/parceiros` | hero com folga; acordeão + formulário enviam |
| `/blog` | 3 sections com ritmo; modal abre; feed/fallback |
| `/contato` | título de página + formulário; não vazia |
| `/privacidade` | topo padrão; card branco sobreposto ok |
| header | transparente só na home no topo; sólido no resto |

- [ ] **Step 3: Regressão de comportamento**

Confirmar: formulário de contato (modal e seção) envia; menu mobile abre/fecha; navegação entre páginas fecha o menu; carrossel e acordeões funcionam; sem scroll horizontal.

- [ ] **Step 4: Commit final (se houver ajustes de tuning)**

```bash
git add -A
git commit -m "chore: ajustes finais de verificação visual"
```

---

## Notas de auto-revisão (cobertura do spec)

- §4.1 tokens → Task 1. §4.2 superfícies → Task 1 + aplicadas nas Tasks 6-10. §4.3 `<Section>` → Task 2. §4.4 `<SectionHeader>` → Task 3. §4.5 header → Task 4. §4.6 páginas → Tasks 5-10. §4.7 hero LCP → Task 11. §6 verificação → Task 12.
- Ordem respeita dependências: tokens/componentes antes das migrações; `ContactSection` (compartilhada) antes das páginas que a consomem.
