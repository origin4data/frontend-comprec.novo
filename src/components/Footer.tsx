import Link from 'next/link';
import Image from 'next/image';
import { SITE_CONFIG, NAV_LINKS } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="text-white relative overflow-hidden noise-overlay" style={{ background: '#020d0b' }}>
      {/* Gold top line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(to right, transparent, rgba(196,151,58,0.4), transparent)' }}
      />
      {/* Glow decorations */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-comprec-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-comprec-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container-wide py-14 sm:py-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Brand */}
          <div className="lg:col-span-1">
            <Image
              src="/images/logoNomeWhite.png"
              alt="Comprec"
              width={140}
              height={28}
              className="h-7 w-auto mb-5 opacity-90"
            />
            <p className="text-white/60 text-sm leading-relaxed mb-5">
              Especialistas em antecipação e consultoria de precatórios.
              Transformamos seu direito em oportunidade com segurança e
              transparência.
            </p>
            <div className="text-white/40 text-xs space-y-1 mb-7">
              <p className="font-semibold text-white/60">CNPJ: {SITE_CONFIG.cnpj}</p>
              <p>{SITE_CONFIG.address}</p>
            </div>
            <div className="flex gap-5">
              <a href={SITE_CONFIG.social.instagram} target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-comprec-400 transition-colors" aria-label="Instagram">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a href={SITE_CONFIG.social.linkedin} target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-comprec-400 transition-colors" aria-label="LinkedIn">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a href={SITE_CONFIG.social.youtube} target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-comprec-400 transition-colors" aria-label="YouTube">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
                  <polygon fill="white" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" />
                </svg>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-extra-wide text-white/40 mb-5">
              Navegação
            </h3>
            <ul className="space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/60 hover:text-comprec-400 transition-colors text-sm flex items-center gap-2.5 group"
                  >
                    <span className="w-1 h-1 bg-white/20 rounded-full group-hover:bg-comprec-400 transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Suporte */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-extra-wide text-white/40 mb-5">
              Suporte
            </h3>
            <ul className="space-y-5">
              <li className="border-l border-white/10 pl-3">
                <p className="text-white/40 text-2xs font-semibold uppercase tracking-wider mb-1">
                  WhatsApp
                </p>
                <a
                  href={`https://wa.me/${SITE_CONFIG.phoneClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-comprec-400 transition-colors text-sm"
                >
                  {SITE_CONFIG.phone}
                </a>
              </li>
              <li className="border-l border-white/10 pl-3">
                <p className="text-white/40 text-2xs font-semibold uppercase tracking-wider mb-1">
                  E-mail
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="text-white/70 hover:text-comprec-400 transition-colors text-sm"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="border-l border-white/10 pl-3">
                <p className="text-white/40 text-2xs font-semibold uppercase tracking-wider mb-1">
                  Horário
                </p>
                <p className="text-white/70 text-sm">Seg a Sex, 9h às 18h</p>
              </li>
            </ul>
          </div>

          {/* Institucional */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-extra-wide text-white/40 mb-5">
              Institucional
            </h3>
            <ul className="space-y-3 mb-8">
              <li>
                <Link
                  href="/privacidade"
                  className="text-white/60 hover:text-comprec-400 transition-colors text-sm flex items-center gap-2.5 group"
                >
                  <span className="w-1 h-1 bg-white/20 rounded-full group-hover:bg-comprec-400 transition-colors" />
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link
                  href="/sobre"
                  className="text-white/60 hover:text-comprec-400 transition-colors text-sm flex items-center gap-2.5 group"
                >
                  <span className="w-1 h-1 bg-white/20 rounded-full group-hover:bg-comprec-400 transition-colors" />
                  Quem Somos
                </Link>
              </li>
            </ul>
            <div className="border-t border-white/10 pt-5">
              <p className="text-white/30 text-xs leading-relaxed">
                Site seguro · SSL · Em conformidade com a LGPD
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container-wide py-5">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-white/30 text-xs text-center sm:text-left">
              © {new Date().getFullYear()} Comprec — Gestão de Ativos Judiciais.
              Todos os direitos reservados.
            </p>
            <span className="text-white/20 text-xs font-bold tracking-widest uppercase">Comprec</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
