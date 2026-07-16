'use client';

import { useEffect } from 'react';

// Fallback de último recurso: dispara quando o próprio root layout falha.
// Precisa renderizar <html>/<body> e usa estilos inline (globals.css não é carregado aqui).
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '2rem 1.25rem',
          background: '#06302a',
          color: '#ffffff',
          fontFamily:
            "'DM Sans', system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: '3.5rem',
            fontWeight: 700,
            color: 'rgba(72,186,184,0.35)',
            marginBottom: '1rem',
          }}
        >
          Ops
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 600, margin: '0 0 0.75rem' }}>
          Algo deu errado
        </h1>
        <p
          style={{
            color: 'rgba(255,255,255,0.6)',
            maxWidth: '28rem',
            margin: '0 0 2rem',
            lineHeight: 1.6,
          }}
        >
          Encontramos um problema inesperado. Tente recarregar a página.
        </p>
        <button
          onClick={() => reset()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.85rem 1.75rem',
            borderRadius: '0.75rem',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '1rem',
            color: '#ffffff',
            background: '#48bab8',
            boxShadow: '0 8px 32px rgba(72,186,184,0.3)',
          }}
        >
          Tentar novamente
        </button>
      </body>
    </html>
  );
}
