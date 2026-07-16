'use client';

import Image from 'next/image';
import { Instagram } from 'lucide-react';

const INSTAGRAM_URL = 'https://www.instagram.com/comprecativos/';

/**
 * Botão flutuante (apenas web/desktop) fixo no canto direito, com os ícones
 * da Comprec + Instagram juntos, levando ao perfil @comprecativos.
 */
export function InstagramFloat() {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Siga a Comprec no Instagram (@comprecativos)"
      className="group fixed right-5 bottom-5 z-40 hidden md:block"
    >
      <div className="relative flex items-center">
        {/* Rótulo — aparece à esquerda no hover */}
        <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-forest-900/95 px-3 py-1.5 text-white text-sm font-semibold shadow-lg ring-1 ring-white/10 opacity-0 translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
          Seguir no Instagram
        </span>

        {/* Ícones Comprec + Instagram juntos */}
        <span className="flex items-center rounded-full bg-forest-900/90 backdrop-blur-md ring-1 ring-white/15 shadow-2xl p-1.5 transition-transform duration-300 group-hover:scale-105">
          <span className="w-9 h-9 rounded-full bg-forest-900 ring-2 ring-white/15 flex items-center justify-center overflow-hidden shrink-0">
            <Image
              src="/images/logoWhite.png"
              alt="Comprec"
              width={24}
              height={24}
              className="object-contain"
            />
          </span>
          <span
            className="w-9 h-9 -ml-3 rounded-full ring-2 ring-forest-900 flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)' }}
          >
            <Instagram className="w-4 h-4 text-white" strokeWidth={2.2} />
          </span>
        </span>
      </div>
    </a>
  );
}
