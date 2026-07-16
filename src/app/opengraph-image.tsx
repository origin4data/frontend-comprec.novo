import { ImageResponse } from 'next/og';
import { SITE_CONFIG } from '@/lib/constants';

export const runtime = 'edge';

export const alt = SITE_CONFIG.fullName;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Card social gerado dinamicamente (1200×630) com a identidade da Comprec.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '90px',
          background: 'linear-gradient(135deg, #0a4a41 0%, #06302a 60%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Etiqueta */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
            marginBottom: '34px',
            fontSize: '26px',
            letterSpacing: '4px',
            textTransform: 'uppercase',
            color: '#c4973a',
            fontWeight: 700,
          }}
        >
          <div style={{ width: '54px', height: '3px', background: '#c4973a' }} />
          Gestão de Ativos Judiciais
        </div>

        {/* Wordmark */}
        <div style={{ display: 'flex', fontSize: '108px', fontWeight: 800, lineHeight: 1 }}>
          Comprec
        </div>

        {/* Título */}
        <div
          style={{
            display: 'flex',
            fontSize: '52px',
            fontWeight: 700,
            lineHeight: 1.15,
            marginTop: '30px',
            maxWidth: '900px',
          }}
        >
          Antecipe seus <span style={{ color: '#48bab8', marginLeft: '16px' }}>Precatórios</span>
        </div>

        {/* Subtítulo */}
        <div
          style={{
            display: 'flex',
            fontSize: '30px',
            color: 'rgba(255,255,255,0.7)',
            marginTop: '26px',
            maxWidth: '880px',
            lineHeight: 1.4,
          }}
        >
          Consultoria e antecipação de precatórios com transparência e segurança jurídica.
        </div>

        {/* Rodapé */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            marginTop: '56px',
            fontSize: '26px',
            color: 'rgba(255,255,255,0.55)',
          }}
        >
          <div style={{ width: '12px', height: '12px', borderRadius: '999px', background: '#48bab8' }} />
          comprec.com.br
        </div>
      </div>
    ),
    { ...size },
  );
}
