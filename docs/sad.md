# Software Architecture Document (SAD) — Projeto Citrino

> **Status:** documento vivo. Deve ser consultado e atualizado a cada alteração arquitetural relevante.
> **Stack de referência:** Java 21 · Spring Boot 4.1.0 (Spring Framework 7 / Jakarta) · PostgreSQL 16+ · pacote base `com.wallacy.citrino`.

---

## 1. Visão Geral do Sistema

O **Projeto Citrino** é o backend central (portal) que centraliza e correlaciona dados analíticos de dashboards, as configurações operacionais do bot de atendimento automatizado (**Platina**) e o gerenciamento do dashboard de **CRM**. Ele atua como a inteligência central do ecossistema, integrando múltiplos serviços externos e expondo uma API segura, performática e paginada para os frontends.

### 1.1 Objetivos de Negócio e Técnicos
- **Centralização de dados:** consolidar leads, métricas de tráfego (Meta Ads), UTMs e dados operacionais dos clientes.
- **Interoperabilidade de APIs:** comunicar de forma resiliente com provedores externos (Meta Ads API, Google Agenda, WhatsApp via MegaAPI/BotConversa, CRMs como Kommo/GHL).
- **Escalabilidade e desempenho:** suportar picos de webhooks e requisições de dashboard em tempo real via mensageria assíncrona e cache multinível, mantendo um servidor enxuto.
- **Isolamento multitenant por contexto:** garantir que cada usuário acesse estritamente os dados dos clientes aos quais tem permissão expressa.
- **Manutenção simples e desenvolvimento rápido:** manter o projeto propositalmente simples, favorecendo assistência por IA (Claude Code) desde o primeiro commit.

---

## 2. Estilo Arquitetural

Adota-se o padrão **Monolito Modular baseado em MVC (Model-View-Controller)**. É uma única unidade de deploy, mas com organização de pacotes rigorosamente segmentada por domínio e por capacidade técnica. Isso reduz o acoplamento e permite extrair módulos (ex.: bot, mensageria) para serviços independentes no futuro, sem reescrita completa.

### 2.1 Estrutura de Pacotes (`com.wallacy.citrino`)

```text
src/main/java/com/wallacy/citrino/
│
├── config/          # Configurações globais (beans, profiles, properties)
├── cache/           # Abstrações de cache L1 (Caffeine) e L2 (Redis)  [infra planejada]
├── event/           # Eventos internos (ApplicationEvent) para desacoplamento
├── messaging/       # Producers, consumers e config de filas RabbitMQ
├── websocket/       # Handshake, interceptors e tópicos STOMP
├── security/        # Filtros, JWT providers, OAuth2 Authorization/Resource Server
├── exception/       # GlobalExceptionHandler e mapeamento de status HTTP
├── entity/          # Entidades globais/compartilhadas (quando houver)
├── dtos/            # DTOs genéricos (records)
├── pojo/            # POJOs para payloads temporários / estruturas simples
├── mapper/          # Interfaces MapStruct (Entity ↔ DTO)  [dep. a adicionar]
├── util/            # Utilitários puros (ex.: PhoneUtils)
│
└── modules/         # Módulos de domínio autocontidos
    ├── users/       # Usuários internos e controle de acesso
    ├── clientes/    # Cliente (tenant central do portal)
    ├── credenciais/ # Chaves/tokens de integração por cliente
    ├── leads/       # Captura e ciclo de vida de leads
    ├── utms/        # Parâmetros de marketing por lead
    ├── bot/         # Config do bot Platina + motor de fluxo de IA
    ├── meta/        # Integração e analytics da Meta Ads API
    └── google/      # Integração com Google Agenda
```

> Cada módulo em `modules/` replica, quando aplicável, a subestrutura interna:
> `entity/` · `repository/` · `service/` · `controller/` · `dtos/` · `mapper/` · `exception/`.

---

## 3. Stack Tecnológica e Infraestrutura

| Camada | Tecnologia | Observação |
|---|---|---|
| Linguagem | **Java 21** | Aproveitar Virtual Threads para I/O de integrações. |
| Framework | **Spring Boot 4.1.0** (Spring Framework 7 / Jakarta) | Ver `pom.xml`; starters no padrão Boot 4.x. |
| Persistência | **PostgreSQL 16+** | Fonte única da verdade. Banco **já existente** (ver `docs/base/registro_tabelas`). |
| Testes rápidos | **H2** (in-memory) | Suíte de testes de integração. |
| Migrations | **Flyway** (`flyway-database-postgresql`) | Versionamento imperativo de schema. |
| Mensageria | **RabbitMQ** (`spring-boot-starter-amqp`) | Tarefas em background + rate-limiting de APIs externas. |
| View | **Thymeleaf** (+ `thymeleaf-extras-springsecurity6`) | Renderização server-side quando necessário. |
| Segurança | **Spring Security 6 + OAuth2** (Authorization + Resource Server) | JWT. |
| Real-time | **WebSocket** (STOMP) | Atualização de dashboards. |
| E-mail | **Spring Mail** | Notificações. |
| Cache L1 | **Caffeine** (in-JVM) | ⚠️ **Dependência a adicionar** ao `pom.xml`. |
| Cache L2 | **Redis** | ⚠️ **A adicionar** ao `pom.xml` e ao `compose.yaml` (hoje só há Postgres + RabbitMQ). |

> **Nota de infraestrutura:** o `compose.yaml` atual sobe apenas `postgres` e `rabbitmq`. Redis deve ser adicionado ao Compose e a dependência `spring-boot-starter-data-redis` (+ Caffeine) ao `pom.xml` antes de implementar a estratégia de cache descrita na seção 5.

---

## 4. Segurança, Autenticação e Autorização

Modelo híbrido **OAuth2 + JWT** com **RBAC** somado a **isolamento por contexto de cliente** (tenant-level security).

### 4.1 Ciclo de Vida dos Tokens
1. **Access Token** — JWT assinado (RSA), duração **1 hora**, armazenado no client em memória (não em `localStorage`, mitigando XSS).
2. **Refresh Token** — identificador opaco validado no Redis (L2), duração **30 dias**, armazenado em cookie `HttpOnly`, `Secure`, `SameSite=Strict`.

### 4.2 Perfis (RBAC)
- **`ROLE_ADMIN`** — acesso global e irrestrito a todos os clientes e operações.
- **`ROLE_GESTOR`** — acesso expandido (ex.: criar usuários, atribuir acessos), **limitado aos clientes aos quais está associado**.
- **`ROLE_USER`** — operador básico; leitura e modificação nos módulos delegados dos clientes a que tem acesso.

### 4.3 A Regra de Ouro do Contexto (isolamento por cliente)
Perfil sozinho **não basta**: toda operação sobre um recurso pertencente a um cliente exige que o usuário tenha acesso àquele cliente. A verificação acontece via `@PreAuthorize` / AOP antes da operação:

```text
Acesso autorizado  ⇔  perfil = ADMIN  OU  clienteAlvo ∈ clientesAutorizados(usuário)
```

Caso contrário → **HTTP 403 Forbidden**. Essa regra se aplica em cascata: com acesso a um cliente, o usuário acessa tudo que pertence a ele (leads, credenciais, utms, bot, etc.).

---

## 5. Desempenho: Cache L1 e L2

Padrão de **cache híbrido de dois níveis** para reduzir carga no PostgreSQL:

1. **L1 (local, in-JVM) — Caffeine:** dados de altíssima recorrência e quase estáticos (permissões de rota do usuário atual, metadados de tabelas auxiliares como `tb_setores`). Sem overhead de rede.
2. **L2 (distribuído) — Redis:** dados dinâmicos compartilhados (payloads de dashboard que atualizam em janelas fixas, sessões, refresh tokens ativos, contexto de acesso do usuário).

**No login**, ao autenticar, monta-se o objeto de contexto de acesso do cliente e serializa-se no Redis. Requisições seguintes autenticam o `access_token` batendo no Redis, eliminando o `SELECT ... JOIN` de permissões a cada requisição.

---

## 6. Comunicação Assíncrona e Resiliência (RabbitMQ)

Integrações externas sofrem com latência, indisponibilidade e limites de requisições/minuto. Filas assíncronas isolam esse risco das threads HTTP.

### 6.1 Topologia proposta (por integração)
- `q.whatsapp.messages` — despacho/recebimento de mensagens WhatsApp (MegaAPI/BotConversa), evitando reter threads do Tomcat no processamento do chatbot.
- `q.google.calendar` — sincronização de agenda em lote, respeitando cotas da Google API.
- `q.meta.ads` — coleta recorrente de dados de anúncios (ver `tb_meta_ads`/`tb_dados_trafego`).
- `q.crm.sync` — sincronização de CRMs (`tb_crm_clientes`; ex.: Kommo/GHL).
- `q.bot.rag` — webhook de atualização de RAG do bot, encaminhado ao **n8n** para vetorização.

### 6.2 Tratamento de falhas
Uso de **Dead Letter Exchange (DLX)**: mensagens que falham por timeout vão para uma fila de retry com **exponential backoff** antes de descarte ou intervenção humana.

---

## 7. Real-Time via WebSockets (STOMP)

Atualização de dashboards sem *polling* constante, usando WebSocket com subprotocolo **STOMP**.

### 7.1 Diretrizes para não sobrecarregar o servidor
1. **Tópicos segmentados por cliente:** clientes assinam canais isolados, ex.: `/topic/cliente.{clienteId}.dashboard`. Sem broadcast global — um cliente nunca recebe tráfego de outro.
2. **Debouncing no backend:** mutações em lote (ex.: importação massiva de leads via webhook) **não** disparam um evento por linha. O sistema consolida as mutações por uma janela curta (ex.: ~2s, ancorada no Redis) e envia **um único** payload leve de notificação, ex.: `{"refresh": true, "module": "leads"}`. O frontend então busca os dados via HTTP paginado.
3. **Payloads mínimos:** o WebSocket sinaliza "há atualização"; o dado pesado trafega pelo REST paginado, mantendo o broker leve.

---

## 8. Integrações Externas (mapa)

| Integração | Finalidade | Dados/Tabelas relacionados |
|---|---|---|
| **Meta Ads API** | Dados de campanhas/anúncios para o dashboard | `tb_meta_ads`, `tb_dados_trafego` |
| **Google Agenda** | Conceder acesso e controlar agendas do cliente | módulo `google/` |
| **WhatsApp (MegaAPI / BotConversa)** | Envio/recebimento de mensagens | `tb_credenciais.megaapi_instancia`, `token_botconversa`; `tb_chat_messages` |
| **CRM (Kommo / GHL / outros)** | Alterar CRM de diversas formas | `tb_crm_clientes` (jsonb por `provider`), `tb_credenciais.token_kommo`, `token_ghl` |
| **n8n** | Processamento pesado de RAG do bot | fila `q.bot.rag` |

> ⚠️ A narrativa original citava **UAZAPI** para WhatsApp; o schema atual usa **MegaAPI/BotConversa**. Divergência registrada no SDD (seção "Pontos a validar").

---

## 9. Estratégia de Banco de Dados (existente)

O PostgreSQL **já existe e está operacional** (schema em `docs/base/registro_tabelas`, formato DBML). Estratégia inicial:
1. **Parear** as entidades JPA com as tabelas existentes e validar a conexão em modo **read-only / `ddl-auto=validate`**.
2. Somente depois, **evoluir** o schema de forma controlada via **Flyway**, com migrations versionadas — nunca com `ddl-auto=update` em produção.

O modelo de dados detalhado e os relacionamentos estão especificados no **SDD** (`docs/sdds/initial-sdd-starting-project.md`).
