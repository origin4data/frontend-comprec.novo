'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Loga no console do navegador; em produção isso pode ser enviado a um serviço.
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-5 pt-28 text-center">
      <div className="font-display text-7xl sm:text-8xl text-comprec-400/20 mb-4">Ops</div>
      <h1 className="font-display text-2xl sm:text-3xl text-gray-900 mb-3">
        Algo deu errado
      </h1>
      <p className="text-gray-500 mb-8 max-w-md">
        Encontramos um problema inesperado ao carregar esta página. Você pode
        tentar novamente ou voltar ao início.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={() => reset()} className="btn-primary">
          <RefreshCw className="w-4 h-4" />
          Tentar novamente
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-gray-600 border border-gray-200 hover:border-gray-300 hover:text-gray-800 transition-colors"
        >
          Voltar ao Início
        </Link>
      </div>
    </div>
  );
}
