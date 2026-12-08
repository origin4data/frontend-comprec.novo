#!/usr/bin/env bash
# Stack do site (ghcr.io/origin4data/site-comprec) na VPS da Comprec: cria ou atualiza pela API do Portainer e
# garante o webhook de SERVICO, que pede a imagem da tag de novo e troca o container. Versionado em docker/site.sh;
# na VPS fica em /opt/comprec/bin/site.sh (instalacao e uso em docs/DEPLOY.md, secao 2). Rodar como wallacy:
#
#   bash site.sh implantar < docker/stack.yml   cria ou atualiza a stack e garante o webhook
#   bash site.sh webhook                        escreve a URL do webhook, so para o "gh secret set" (nunca a tela)
#   bash site.sh estado                         stack, imagem, tarefas, webhook (sem a URL), conta de servico
#                                               (sem o valor) e o commit que a VPS serve
#
# A conta de servico do site fica em /opt/comprec/secrets/site-api.env (600), com as linhas
# COMPREC_API_EMAIL=... e COMPREC_API_SENHA=... . Sem o arquivo, o site sobe e o formulario de parceiros responde
# 503 (o de contato continua funcionando).
# A URL do webhook fica em /opt/comprec/secrets/webhook-site.url (600): o token e o segredo.
set -euo pipefail
umask 077

API=http://127.0.0.1:9000/api
S=/opt/comprec/secrets
PUBLICO=https://painel.comprec.com.br
JQ_IMAGEM=ghcr.io/jqlang/jq:1.7.1
STACK=comprec_site
SERVICO="${STACK}_site"
DOMINIO=www.comprec.com.br
ARQUIVO_WEBHOOK="$S/webhook-site.url"
ARQUIVO_CONTA="$S/site-api.env"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

jq_() { docker run --rm -i "$JQ_IMAGEM" "$@"; }

# Variaveis da stack: as de infraestrutura e a conta de servico. O jq le o arquivo da conta pela entrada padrao,
# para a senha nunca aparecer na linha de comando (ps) nem na tela.
variaveis() {
  local conta=/dev/null
  if [ -s "$ARQUIVO_CONTA" ]; then
    conta="$ARQUIVO_CONTA"
  else
    echo "AVISO: $ARQUIVO_CONTA ausente; o formulario de parceiros vai responder 503" >&2
  fi
  tr -d '\r' < "$conta" | jq_ -R -s '
    [ split("\n")[]
      | select(test("^(COMPREC_API_EMAIL|COMPREC_API_SENHA)="))
      | capture("^(?<name>[A-Z_]+)=(?<value>.*)$") ]
    + [ {name: "COMPREC_API_URL", value: "https://api.comprec.com.br"},
        {name: "TRAEFIK_NETWORK", value: "network_swarm_public"},
        {name: "CERT_RESOLVER", value: "letsencryptresolver"} ]'
}

login() {
  J=$(printf '{"username":"admin","password":"%s"}' "$(cat "$S/portainer_admin.txt")" \
    | curl -s -X POST "$API/auth" -H 'Content-Type: application/json' --data @- \
    | sed -n 's/.*"jwt":"\([^"]*\)".*/\1/p')
  [ -n "$J" ] || { echo "login no Portainer falhou"; exit 1; }
  # O endpoint e o do Swarm local: o mesmo da stack do backend.
  curl -s "$API/stacks" -H "Authorization: Bearer $J" > "$TMP/stacks.json"
  EP=$(jq_ -r '.[] | select(.Name == "comprec_hub") | .EndpointId' < "$TMP/stacks.json")
  [ -n "$EP" ] || { echo "stack comprec_hub nao encontrada (para descobrir o endpoint)"; exit 1; }
}

api() { curl -s -H "Authorization: Bearer $J" "$@"; }

id_da_stack() { jq_ -r --arg n "$STACK" '.[] | select(.Name == $n) | .Id' < "$TMP/stacks.json"; }

id_do_servico() {
  api -G "$API/endpoints/$EP/docker/services" --data-urlencode "filters={\"name\":[\"$SERVICO\"]}" \
    | jq_ -r --arg n "$SERVICO" '.[] | select(.Spec.Name == $n) | .ID'
}

implantar() {
  cat > "$TMP/stack.yml"
  grep -q 'origin4data/site-comprec' "$TMP/stack.yml" \
    || { echo "o arquivo da stack nao veio pela entrada padrao (use: site.sh implantar < docker/stack.yml)"; exit 1; }
  login
  variaveis > "$TMP/env.json"
  ID=$(id_da_stack)
  if [ -z "$ID" ]; then
    SWARM=$(api "$API/endpoints/$EP/docker/swarm" | jq_ -r '.ID')
    [ -n "$SWARM" ] && [ "$SWARM" != null ] || { echo "nao achei o id do Swarm no endpoint $EP"; exit 1; }
    # O jq roda num container e nao enxerga os arquivos do host: tudo entra pela entrada padrao.
    jq_ -n --arg nome "$STACK" --arg swarm "$SWARM" --rawfile arquivo /dev/stdin \
      '{Name: $nome, SwarmID: $swarm, StackFileContent: $arquivo}' < "$TMP/stack.yml" > "$TMP/corpo.json"
    cat "$TMP/corpo.json" "$TMP/env.json" | jq_ -s '.[0] + {Env: .[1]}' > "$TMP/payload.json"
    codigo=$(api -o "$TMP/resposta.json" -w '%{http_code}' -X POST \
      "$API/stacks/create/swarm/string?endpointId=$EP" -H 'Content-Type: application/json' --data @"$TMP/payload.json")
    acao="criada"
  else
    jq_ -n --rawfile arquivo /dev/stdin '{StackFileContent: $arquivo, Prune: false, PullImage: true}' \
      < "$TMP/stack.yml" > "$TMP/corpo.json"
    cat "$TMP/corpo.json" "$TMP/env.json" | jq_ -s '.[0] + {Env: .[1]}' > "$TMP/payload.json"
    codigo=$(api -o "$TMP/resposta.json" -w '%{http_code}' -X PUT \
      "$API/stacks/$ID?endpointId=$EP" -H 'Content-Type: application/json' --data @"$TMP/payload.json")
    acao="atualizada"
  fi
  [ "$codigo" = 200 ] || { echo "Portainer recusou (HTTP $codigo): $(head -c 300 "$TMP/resposta.json")"; exit 1; }
  echo "stack $STACK $acao"

  SVC=""
  for _ in $(seq 1 30); do
    SVC=$(id_do_servico)
    [ -n "$SVC" ] && break
    sleep 2
  done
  [ -n "$SVC" ] || { echo "servico $SERVICO nao apareceu no Swarm"; exit 1; }

  TOKEN=$(api -G "$API/webhooks" --data-urlencode "filters={\"ResourceID\":\"$SVC\",\"EndpointID\":$EP}" \
    | jq_ -r '.[0].Token // empty')
  if [ -z "$TOKEN" ]; then
    TOKEN=$(api -X POST "$API/webhooks" -H 'Content-Type: application/json' \
      --data "{\"ResourceID\":\"$SVC\",\"EndpointID\":$EP,\"WebhookType\":1,\"RegistryID\":0}" \
      | jq_ -r '.Token // empty')
    [ -n "$TOKEN" ] || { echo "nao consegui criar o webhook do servico $SERVICO"; exit 1; }
    echo "webhook de servico criado"
  else
    echo "webhook de servico ja existia"
  fi
  printf '%s/api/webhooks/%s' "$PUBLICO" "$TOKEN" > "$ARQUIVO_WEBHOOK"
  echo "URL do webhook gravada em $ARQUIVO_WEBHOOK (para o secret: docs/DEPLOY.md, secao 2)"
  aguardar
}

# Espera o servico convergir: a tarefa nova saudavel (o healthcheck da stack) e o update concluido, ou o rollback.
aguardar() {
  local estado_update replicas
  for _ in $(seq 1 30); do
    estado_update=$(docker service inspect "$SERVICO" --format '{{if .UpdateStatus}}{{.UpdateStatus.State}}{{end}}')
    replicas=$(docker service ls --filter "name=$SERVICO" --format '{{.Replicas}}')
    case "$estado_update" in
      updating|rollback_started) ;;
      *) [ "$replicas" = "1/1" ] && break ;;
    esac
    sleep 5
  done
  echo "servico $SERVICO: replicas ${replicas:-?}, update ${estado_update:-sem update (criado agora)}"
  docker service ps "$SERVICO" --format '  {{.Name}} {{.CurrentState}} {{.Error}}' | head -3
  case "$estado_update" in
    rollback_*|paused) echo "ATENCAO: o update nao foi aplicado; ver docker service ps $SERVICO --no-trunc"; exit 1 ;;
  esac
}

webhook() {
  [ -s "$ARQUIVO_WEBHOOK" ] || { echo "sem webhook: rode site.sh implantar antes" >&2; exit 1; }
  cat "$ARQUIVO_WEBHOOK"
}

estado() {
  echo "== $STACK ($DOMINIO)"
  if docker service inspect "$SERVICO" >/dev/null 2>&1; then
    docker service inspect "$SERVICO" --format '   imagem: {{.Spec.TaskTemplate.ContainerSpec.Image}}'
    docker service ps "$SERVICO" --format '   {{.Name}} {{.CurrentState}} {{.Error}}' | head -3
  else
    echo "   servico ainda nao existe"
  fi
  [ -s "$ARQUIVO_WEBHOOK" ] && echo "   webhook: gravado" || echo "   webhook: ausente"
  if [ -s "$ARQUIVO_CONTA" ]; then
    echo "   conta de servico: $(grep -c -E '^(COMPREC_API_EMAIL|COMPREC_API_SENHA)=.' "$ARQUIVO_CONTA") de 2 variaveis"
  else
    echo "   conta de servico: ausente"
  fi
  commit=$(curl -sk -m 10 --resolve "$DOMINIO:443:127.0.0.1" "https://$DOMINIO/api/versao" 2>/dev/null \
    | sed -n 's/.*"commit":"\([^"]*\)".*/\1/p')
  echo "   commit servido pela VPS: ${commit:-nenhum}"
  for h in comprec.com.br "$DOMINIO"; do
    echo "   DNS de $h: $(getent hosts "$h" | awk '{print $1}' | head -1)"
  done
}

case "${1:-}" in
  implantar) implantar ;;
  webhook) webhook ;;
  estado) estado ;;
  *) sed -n '2,13p' "$0"; exit 1 ;;
esac
