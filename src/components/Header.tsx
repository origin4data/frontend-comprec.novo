'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, MessageSquare, Mail } from 'lucide-react';
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants';
import { ContactModal } from './ContactForm';

export function Header() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || modalOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen, modalOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 w-full z-40 transition-all duration-500 ${
          scrolled || pathname !== '/'
            ? 'bg-forest-900/85 backdrop-blur-md border-b border-white/10'
            : 'bg-transparent'
        }`}
      >
        <nav className="container-wide">
          <div className="flex justify-between items-center h-[4.25rem]">

            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0">
              <Image
                src="/images/logoNomeWhite.png"
                alt="Comprec"
                width={140}
                height={28}
                className="h-7 w-auto transition-opacity duration-300"
                priority
              />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-white/60" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:block">
              <button
                onClick={() => setModalOpen(true)}
                className="transition-all duration-300 !py-2.5 !px-6 !text-sm rounded-xl font-semibold border border-white/30 text-white hover:bg-white/10 backdrop-blur-sm"
              >
                Fale Conosco
              </button>
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden flex flex-col justify-center items-center w-10 h-10 gap-[5px] relative z-50 transition-colors text-white"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              <span
                className={`block h-[1.5px] bg-current rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? 'w-5 rotate-45 translate-y-[6.5px]' : 'w-5'
                }`}
              />
              <span
                className={`block h-[1.5px] bg-current rounded-full transition-all duration-300 ${
                  menuOpen ? 'w-0 opacity-0' : 'w-3.5'
                }`}
              />
              <span
                className={`block h-[1.5px] bg-current rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? 'w-5 -rotate-45 -translate-y-[6.5px]' : 'w-5'
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Full-Screen Menu — só renderiza no cliente */}
      {mounted && <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-40 lg:hidden"
              style={{ background: 'rgba(3,15,13,0.6)', backdropFilter: 'blur(4px)' }}
              onClick={() => setMenuOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-[400px] z-50 lg:hidden flex flex-col noise-overlay"
              style={{ background: '#06302a' }}
            >
              {/* Gold top accent */}
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{ background: 'linear-gradient(to right, transparent, rgba(196,151,58,0.5), transparent)' }}
              />

              {/* Header row */}
              <div className="flex justify-between items-center px-6 h-[4.25rem] border-b border-white/10 shrink-0">
                <Image
                  src="/images/logoNomeWhite.png"
                  alt="Comprec"
                  width={120}
                  height={24}
                  className="h-6 w-auto opacity-90"
                />
                <button
                  onClick={() => setMenuOpen(false)}
                  className="flex flex-col justify-center items-center w-10 h-10 gap-[5px] text-white"
                  aria-label="Fechar menu"
                >
                  <span className="block w-5 h-[1.5px] bg-current rounded-full rotate-45 translate-y-[3.5px]" />
                  <span className="block w-5 h-[1.5px] bg-current rounded-full -rotate-45 -translate-y-[3.5px]" />
                </button>
              </div>

              {/* Nav links */}
              <nav className="flex-1 flex flex-col justify-center px-8 py-10 overflow-y-auto">
                {NAV_LINKS.map((link, i) => {
                  const isActive = pathname === link.href;
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.12 + i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline gap-4 py-4 border-b border-white/[0.07] last:border-0"
                      >
                        <span
                          className="font-display text-xs leading-none shrink-0 transition-colors duration-300"
                          style={{ color: 'rgba(72,186,184,0.4)' }}
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`font-display text-2xl leading-none transition-colors duration-300 ${
                            isActive ? 'text-comprec-400' : 'text-white group-hover:text-comprec-400'
                          }`}
                        >
                          {link.label}
                        </span>
                        {isActive && (
                          <span
                            className="ml-auto w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ background: 'var(--comprec-teal)' }}
                          />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Bottom CTA + contacts */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.4 }}
                className="px-8 py-8 border-t border-white/10 shrink-0 space-y-5"
              >
                <button
                  onClick={() => { setMenuOpen(false); setModalOpen(true); }}
                  className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-300"
                  style={{ background: 'var(--comprec-teal)', boxShadow: '0 8px 24px rgba(72,186,184,0.25)' }}
                >
                  Fale Conosco
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex flex-col gap-2.5">
                  <a
                    href={`https://wa.me/${SITE_CONFIG.phoneClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-white/50 hover:text-white/80 transition-colors text-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    {SITE_CONFIG.phone}
                  </a>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="flex items-center gap-3 text-white/50 hover:text-white/80 transition-colors text-sm"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    {SITE_CONFIG.email}
                  </a>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>}

      {mounted && <ContactModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />}
    </>
  );
}
