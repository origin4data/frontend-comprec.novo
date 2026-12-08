# Deploy do site (www.comprec.com.br)

O site roda na VPS da Comprec (Hostinger, a mesma do backend `api.comprec.com.br` e da plataforma
`interno.comprec.com.br`), como a stack `comprec_site` do Portainer, atrás do Traefik da VPS. Antes rodava na Vercel.

```
push na main ──► GitHub Actions ──► ghcr.io/origin4data/site-comprec:latest
                       │
                       └─► webhook de serviço do Portainer ──► container novo ──► /api/versao confere o commit
```

## 1. Variáveis

| Variável | Onde fica | Quando é lida |
|---|---|---|
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | Variables do repositório no GitHub (opcionais) | No build da imagem: vão embutidas no bundle. Trocar exige um novo push na main. |
| `COMPREC_API_URL` | `docker/site.sh` (`https://api.comprec.com.br`) | Em runtime, pelas rotas de `app/api`. |
| `COMPREC_API_EMAIL`, `COMPREC_API_SENHA` | `/opt/comprec/secrets/site-api.env` na VPS | Em runtime. Nunca no Git, nunca `NEXT_PUBLIC_`. |
| `PORTAINER_WEBHOOK_SITE` | Secret do repositório no GitHub | No deploy. A URL é o segredo: nunca na tela. |

Sem a conta de serviço, o site sobe, e o formulário de parceiros responde 503. O de contato continua funcionando,
porque `/api/public/leads` é aberto.

## 2. Instalação na VPS

Tudo como o usuário `wallacy` (`ssh comprec-vps`).

1. **Script.** Do repositório local:

   ```bash
   ssh comprec-vps 'cat > /opt/comprec/bin/site.sh && chmod 700 /opt/comprec/bin/site.sh' < docker/site.sh
   ```

2. **Conta de serviço.** Um usuário GERENTE dedicado ao site, e não uma conta pessoal. Gravar direto na VPS, sem
   passar o valor por chat nem por log:

   ```bash
   ssh -t comprec-vps 'umask 077; read -rp "e-mail: " e; read -rsp "senha: " s; echo;
     printf "COMPREC_API_EMAIL=%s\nCOMPREC_API_SENHA=%s\n" "$e" "$s" > /opt/comprec/secrets/site-api.env'
   ```

3. **Imagem pública no GHCR.** O primeiro push na main cria o pacote `site-comprec` como privado. Em
   *github.com/orgs/origin4data/packages/container/site-comprec/settings*, mudar a visibilidade para **Public**.
   O código já é público, e a imagem não leva segredo (a conta de serviço entra em runtime). Sem isso, a VPS não
   consegue baixar a imagem.

4. **Stack e webhook.** Cria ou atualiza a stack e grava a URL do webhook em `/opt/comprec/secrets/webhook-site.url`:

   ```bash
   ssh comprec-vps 'bash /opt/comprec/bin/site.sh implantar' < docker/stack.yml
   ```

5. **Conferir antes do DNS.** O Traefik já atende o domínio, mesmo com o DNS ainda apontando para outro lugar:

   ```bash
   ssh comprec-vps 'curl -sk --resolve www.comprec.com.br:443:127.0.0.1 https://www.comprec.com.br/api/versao'
   ```

6. **Secret do webhook**, depois da virada do DNS (seção 3). Antes dela, a conferência do commit bate na hospedagem
   antiga e deixa a run vermelha. Gravar por variável, nunca por pipe direto:

   ```bash
   url=$(ssh comprec-vps 'bash /opt/comprec/bin/site.sh webhook') && [ -n "$url" ] \
     && printf '%s' "$url" | gh secret set PORTAINER_WEBHOOK_SITE -R origin4data/frontend-comprec.novo; unset url
   ```

`site.sh estado` mostra a stack, a imagem, as tarefas, se o webhook e a conta de serviço estão gravados (sem os
valores) e o commit que a VPS serve.

## 3. Virada do DNS

O DNS de `comprec.com.br` está na Cloudflare.

1. Os registros `comprec.com.br` (raiz) e `www` passam a ser do tipo **A** para o IP da VPS, no lugar dos que
   apontam para a Vercel. Os demais registros (MX, TXT de e-mail e verificação) ficam como estão.
2. **Certificado:** com o proxy da Cloudflare (nuvem laranja), o desafio TLS-ALPN do Let's Encrypt não chega à
   VPS. O resolver do Traefik precisa usar o desafio por DNS, com um token da Cloudflare restrito à edição de DNS
   da zona. Sem isso, o certificado não sai, e o modo SSL "Full (strict)" da Cloudflare responde 526.
3. A raiz redireciona para o `www` com o mesmo caminho (301; 308 fora de GET), como a Vercel fazia.
4. Depois de alguns dias no ar, remover o domínio do projeto na Vercel, para ela não disputar o certificado nem
   receber deploys esquecidos.

## 4. Quando o deploy não fica verde

- **"não respondeu"** (curl com erro): é o DNS ou o certificado, e não o container. Ver `site.sh estado` e o log do
  Traefik (`docker service logs traefik_traefik --since 1h | grep -i acme`).
- **"ainda responde outro commit":** o webhook foi aceito, mas o container não trocou. Ver
  `docker service ps comprec_site_site --no-trunc`. Rollback automático aparece como `rollback_completed`: o
  container novo não ficou saudável em `/api/versao`.
- **Imagem não baixa** (`No such image` ou `denied`): o pacote do GHCR ainda está privado (seção 2, passo 3).
