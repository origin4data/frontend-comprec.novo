# Spec — Consistência visual e sistema de layout (Comprec)

**Data:** 2026-07-06
**Autor:** rsvdrigo (+ Claude)
**Status:** Aprovado para planejamento

---

## 1. Objetivo

Padronizar a organização visual do site Comprec (Next.js 14 App Router). Hoje existe um
design system em `globals.css`, mas ele é aplicado de forma inconsistente: cada página e cada
section reinventa espaçamento, offset de topo, tons de fundo e cabeçalho. O resultado é a
sensação de sections "flutuantes" na home e páginas internas "mal organizadas" num monitor
padrão (1080p/1440p).

O trabalho estabelece **um sistema de layout único** (tokens de ritmo + 2 componentes
compartilhados), corrige a **arquitetura do header fixo**, normaliza **todas as páginas** para
esse sistema, e faz **um único ganho de performance** (LCP do hero) preservando o visual atual.

### Critérios de sucesso
- Toda section do site usa o mesmo componente `<Section>` e o mesmo `<SectionHeader>`.
- Todas as páginas internas começam com o **mesmo offset de topo** abaixo do header fixo.
- O ritmo vertical é consistente e ancorado num monitor 1080p (fim do "flutuante").
- Os ~5 tons quase-brancos viram **3 superfícies** definidas.
- `/contato` deixa de parecer vazia (ganha cabeçalho de página).
- O hero pinta o LCP instantaneamente (poster) **sem alterar o reveal visível de ~5s**.
- Nenhuma regressão de comportamento: formulários, navegação, animações e modais seguem iguais.

## 2. Não-objetivos (fora de escopo)

- **Não** substituir Framer Motion nem converter componentes client→server.
- **Não** mudar copy, cores da marca, tipografia ou o reveal visível do hero para o usuário comum.
- **Não** mexer em `src/data/`, rotas de API (`/api/contact`, `/api/blog-feed`), SEO/JSON-LD.
- **Não** redesenhar o hero da home (fica idêntico, exceto poster + reduced-motion).
- **Não** adicionar dependências novas.

## 3. Stack e estrutura atual (referência)

- Next.js 14 (App Router) · TypeScript · TailwindCSS · Framer Motion · lucide-react · react-hook-form + zod.
- Páginas: `/` (home), `/sobre`, `/parceiros`, `/blog`, `/contato`, `/privacidade`, `not-found`.
- Sections da home: `Hero, Stats, Benefits, HowItWorks, Testimonials, ContactSection, FAQ`.
- Design tokens atuais em `src/app/globals.css` (`.section-padding`, `.section-padding-sm`,
  `.container-wide`, `.section-label`, `.card-*`, `.btn-*`).

## 4. Design da solução

### 4.1 Tokens de ritmo vertical (`globals.css`) — ritmo médio aprovado

| Token | Hoje | Novo | Nota |
|---|---|---|---|
| `.section-padding` | `py-20 sm:py-28 lg:py-36` | `py-20 sm:py-24 lg:py-28` | Reduz o vazio de 144px → 112px no lg |
| `.section-padding-sm` | `py-14 sm:py-20 lg:py-24` | `py-14 sm:py-16 lg:py-20` | Compacto real |
| `.section-first` (novo) | — | `pt-28 sm:pt-32 lg:pt-32` | Offset padrão do header fixo (topo de páginas internas) |
| `.container-wide` | `max-w-7xl mx-auto px-5 sm:px-8 lg:px-10` | *inalterado* | Continua a régua horizontal única |

Valores são **tunáveis** durante a implementação por verificação visual, mas partem daqui.

### 4.2 Superfícies (consolidação de fundo)

Definir em `globals.css` (`:root`) e usar SEMPRE via variante do `<Section>`:

- `--surface-light` = `#ffffff` (branco)
- `--surface-muted` = `#F5F3EE` (off-white único — substitui `#FAFBFC`, `#EFF8F7`, `#F7F9F9`)
- `--surface-dark`  = `#06302a` (forest-900)

Regra de alternância na home: `dark(hero) → muted(stats) → dark(benefits) → light(how) →
muted(testimonials) → dark(contact) → light(faq)`. Transições dark→light recebem uma borda/linha
sutil já embutida no `<Section>` quando necessário (via `decor` ou borda superior).

### 4.3 Componente `<Section>` (`src/components/ui/Section.tsx`)

Wrapper único de `<section>`. Centraliza fundo, padding, camadas decorativas e container.

```tsx
type SectionProps = {
  id?: string;
  variant?: 'light' | 'muted' | 'dark';   // default 'light'
  spacing?: 'normal' | 'compact' | 'flush'; // normal=.section-padding, compact=.section-padding-sm, flush=sem py
  first?: boolean;                          // adiciona offset do header (.section-first no topo)
  decor?: 'none' | 'glow' | 'grid';         // camadas ambientes padronizadas (glows/line-grid/noise)
  container?: boolean;                      // default true → embrulha em .container-wide
  className?: string;
  children: React.ReactNode;
};
```

- `variant='dark'` aplica `noise-overlay` + texto claro; `decor='glow'` renderiza os glows
  radiais teal/gold padronizados; `decor='grid'` renderiza `line-grid`.
- `first` combina com `spacing`: usa o top de `.section-first` e o bottom do spacing escolhido.
- Server component sempre que possível (sem estado). É só marcação/estilo.
- **Substitui** as camadas decorativas copy-paste hoje em Benefits, ContactSection, Footer,
  AboutContent, ParceirosContent, PrivacyContent.

### 4.4 Componente `<SectionHeader>` (`src/components/ui/SectionHeader.tsx`)

Padroniza o cabeçalho eyebrow + título + descrição + linha dourada + ação.

```tsx
type SectionHeaderProps = {
  label: string;                    // eyebrow (section-label)
  title: React.ReactNode;
  description?: React.ReactNode;
  variant?: 'light' | 'dark';       // cor do texto conforme o fundo. default 'light'
  align?: 'left' | 'center';        // default 'left'
  divider?: boolean;                // linha dourada abaixo. default true
  action?: React.ReactNode;         // slot à direita (ex: setas do Testimonials)
  className?: string;
};
```

- Mantém o padrão visual atual (mesma tipografia, mesma linha dourada, mesmo eyebrow).
- Usa `<FadeIn>` internamente para preservar a animação de entrada já existente.
- **Substitui** os 7 cabeçalhos hand-rolled (Benefits, HowItWorks, Testimonials, FAQ,
  ContactSection, AboutContent×2, BlogContent×3, ParceirosContent).

### 4.5 Arquitetura do Header (`src/components/Header.tsx` + `layout.tsx`)

- Header **transparente apenas** quando `pathname === '/'` **e** `scrollY === 0` (sobre o vídeo).
  Em qualquer outra combinação (página interna, ou home rolada), fica **sólido** `forest-900/85` +
  `backdrop-blur` + borda inferior.
- **Remover** o `<div>` do gradiente fixo `h-28` em `layout.tsx` (linhas ~132-136): era um hack
  para dar legibilidade ao header transparente sobre páginas claras. Com o header sólido nas
  internas, ele deixa de ser necessário e some a "mancha" no topo das páginas claras.
- Altura do header (`h-[4.25rem]` = 68px) permanece; `.section-first` (pt-28 = 112px) garante a
  folga sobre ela.

### 4.6 Normalização página a página

- **Home (`page.tsx` + sections):** Hero inalterado (exceto §4.7). Demais sections migram para
  `<Section variant/spacing/decor>` + `<SectionHeader>`. **Stats** ganha `spacing='compact'`
  (respiro real) sobre `variant='muted'`, suavizando a transição do hero escuro; mantém os
  contadores e divisores. Alternância de fundo conforme §4.2.
- **`/sobre` (`AboutContent.tsx`):** intro vira `<Section first variant='muted'>`; "Como
  Conduzimos" e "Valores" migram para `<Section>`; tons consolidados; `<SectionHeader>` nos 2
  cabeçalhos. `LazyVideo` mantido.
- **`/parceiros` (`ParceirosContent.tsx`):** hero recebe offset `first`; alinhar paddings ao
  `.container-wide` (mantendo o `max-w-5xl` intencional do formulário como largura de leitura);
  passos 1/2 usam `<SectionHeader>`. Acordeão e formulário (react-hook-form/zod) inalterados.
- **`/blog` (`BlogContent.tsx`):** hero `pt-40` → `first`; as 3 sections migram para `<Section>`;
  cabeçalhos via `<SectionHeader>`. Fetch client e modal inalterados.
- **`/contato` (`page.tsx`):** adicionar **cabeçalho de página curto** (`<Section first
  variant='dark'>` com título "Fale com Nossos Consultores" + subtítulo), seguido da
  `ContactSection`. A `ContactSection`, quando reusada como sub-bloco, não duplica o offset de topo.
- **`/privacidade` (`PrivacyContent.tsx`):** hero escuro migra para `<Section first variant='dark'>`;
  mantém o card branco sobreposto (`-mt`) e o conteúdo. Normaliza só o topo/ritmo.
- **`not-found.tsx`:** garantir folga do header (min-height já cobre; conferir).

### 4.7 Hero — LCP (único item de performance)

Arquivo: `src/components/Hero.tsx`.
- Adicionar `poster="/images/hero-poster.jpg"` (ou `.png`) ao `<video>`. O poster é o 1º frame do
  `/images/comprec.mp4`, gerado via ffmpeg na implementação; se ffmpeg indisponível, usar um frame
  de marca existente como fallback. Resultado: o navegador pinta o poster imediatamente e o LCP
  dispara nele, não nos ~5s do texto.
- Respeitar `prefers-reduced-motion`: quando ativo, o conteúdo do hero (badge, headline, CTAs)
  aparece imediatamente, sem o delay de 4.5–5.65s. Implementar via hook/CSS media query, sem
  alterar o caminho padrão (usuário sem a preferência continua vendo o reveal idêntico).
- Nada mais no hero muda.

## 5. Inventário de arquivos

**Novos:**
- `src/components/ui/Section.tsx`
- `src/components/ui/SectionHeader.tsx`
- `public/images/hero-poster.(jpg|png)` (gerado)

**Editados:**
- `src/app/globals.css` (tokens de ritmo, superfícies, `.section-first`)
- `src/app/layout.tsx` (remover gradiente fixo `h-28`)
- `src/components/Header.tsx` (lógica transparente/sólido por rota)
- `src/components/Hero.tsx` (poster + reduced-motion)
- `src/components/{Stats,Benefits,HowItWorks,Testimonials,ContactSection,FAQ}.tsx`
- `src/app/page.tsx`
- `src/app/sobre/AboutContent.tsx`
- `src/app/parceiros/ParceirosContent.tsx`
- `src/app/blog/BlogContent.tsx`
- `src/app/contato/page.tsx`
- `src/app/privacidade/PrivacyContent.tsx`
- `src/app/not-found.tsx` (conferência)

## 6. Verificação

- `npm run build` e `npm run lint` sem erros novos.
- Rodar `npm run dev` e conferir visualmente em viewport 1920×1080 e 1440×900:
  - Home: hero → stats sem "buraco"; ritmo uniforme entre todas as sections.
  - Cada página interna começa com o mesmo offset abaixo do header sólido; sem "mancha" no topo.
  - `/contato` não parece vazia.
  - Mobile (375px) e tablet (768px) sem quebra.
- Hero: com o vídeo carregando, o poster aparece de imediato; com `prefers-reduced-motion: reduce`
  ativo, o texto aparece sem os 5s.
- Sem regressão: formulários enviam, modal de contato abre, carrossel de depoimentos e acordeão do
  FAQ funcionam, navegação/menu mobile ok.

## 7. Sequência de implementação sugerida

1. Tokens + superfícies em `globals.css`.
2. `<Section>` e `<SectionHeader>`.
3. Header (transparente/sólido) + remover hack do gradiente no layout.
4. Migrar sections da home + `page.tsx`; corrigir Stats.
5. Migrar páginas internas (sobre, parceiros, blog, contato, privacidade, not-found).
6. Hero: poster + reduced-motion.
7. Build/lint + verificação visual e de regressão.
