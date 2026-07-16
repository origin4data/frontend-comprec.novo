'use client';

import { useEffect } from 'react';

type IgWindow = Window & { instgrm?: { Embeds?: { process?: () => void } } };

// Posts em destaque do @comprecativos. Para atualizar, troque as URLs abaixo.
const POSTS = [
  'https://www.instagram.com/p/DaLzFr9S8_8/',
  'https://www.instagram.com/p/DZ-6HUqhn6n/',
  'https://www.instagram.com/p/DZgApz5hBXW/',
  'https://www.instagram.com/p/DZ5wmyIBIxE/',
];

export function InstagramFeed() {
  useEffect(() => {
    const w = window as IgWindow;
    const process = () => w.instgrm?.Embeds?.process?.();

    // Se o script já carregou antes, só reprocessa os blockquotes.
    if (w.instgrm) {
      process();
      return;
    }

    let script = document.getElementById('ig-embed-script') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'ig-embed-script';
      script.src = 'https://www.instagram.com/embed.js';
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener('load', process);
    return () => script?.removeEventListener('load', process);
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 min-[1400px]:grid-cols-4 gap-4 justify-items-center">
      {POSTS.map((url) => (
        <blockquote
          key={url}
          className="instagram-media"
          data-instgrm-permalink={url}
          data-instgrm-version="14"
          style={{
            background: '#FFF',
            border: 0,
            borderRadius: 12,
            boxShadow: '0 1px 12px rgba(0,0,0,0.07)',
            margin: 0,
            maxWidth: 540,
            minWidth: 240,
            width: '100%',
            padding: 0,
          }}
        >
          {/* Fallback enquanto o incorporador não carrega */}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'block', padding: '16px', color: '#2d8583', fontWeight: 600 }}
          >
            Ver post no Instagram
          </a>
        </blockquote>
      ))}
    </div>
  );
}
