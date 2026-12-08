FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* é embutida no bundle DURANTE a compilação: trocar a env do container depois não muda o que o
# navegador recebe. Por isso o rastreamento entra por build-arg, a partir das Variables do GitHub
# (docs/DEPLOY.md, seção 1). Vazias, o site sobe sem GA e sem Pixel, como hoje.
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_META_PIXEL_ID
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_PUBLIC_META_PIXEL_ID=$NEXT_PUBLIC_META_PIXEL_ID \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

# COMPREC_API_URL, COMPREC_API_EMAIL e COMPREC_API_SENHA NÃO entram aqui: são lidas em runtime pelas rotas de
# app/api e vêm da stack (docker/stack.yml), com a conta de serviço guardada só na VPS.

RUN addgroup -S app && adduser -S appuser -G app
COPY --from=build --chown=appuser:app /app/.next/standalone ./
COPY --from=build --chown=appuser:app /app/.next/static ./.next/static
COPY --from=build --chown=appuser:app /app/public ./public

# Commit da imagem, lido em runtime por /api/versao. O pipeline confere essa rota depois do webhook do Portainer
# para saber se o container trocou de fato. Fica no fim: muda a cada push e invalidaria o cache das camadas abaixo.
ARG GIT_SHA
ENV APP_COMMIT=$GIT_SHA

USER appuser
EXPOSE 3000
CMD ["node", "server.js"]
