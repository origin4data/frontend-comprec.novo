/** @type {import('next').NextConfig} */
const nextConfig = {
  // Servidor Node enxuto em .next/standalone, que é o que a imagem Docker leva (Dockerfile, docs/DEPLOY.md).
  output: 'standalone',
  images: {
    // Só WebP: encoda ~5-10x mais rápido que AVIF na 1a requisição (self-hosted,
    // otimização sob demanda). Os poucos KB a mais que o AVIF não compensam os ~2s
    // de encode a frio por imagem que o AVIF custa nesta máquina.
    formats: ['image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
