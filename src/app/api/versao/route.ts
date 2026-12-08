import { NextResponse } from 'next/server';

/**
 * Commit da imagem no ar. O pipeline de deploy chama esta rota depois do
 * webhook do Portainer e só fica verde quando ela devolve o commit do push:
 * um 2xx do webhook não prova que o container trocou.
 *
 * `APP_COMMIT` vem do build-arg `GIT_SHA` (Dockerfile). Fora da imagem, é nulo.
 */
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(
    { commit: process.env.APP_COMMIT || null },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
