# Catraca — MVP de venda de ingressos para eventos pequenos

MVP construído em modo agente (Spec-Driven Development) para vender ingressos de shows em bar, workshops e meetups. O comportamento do produto é definido pelo **brief** (regras R01–R13) e verificado pelo **Fluxo do avaliador** (seção final).

> **Status:** entregue. Produto, PRD, specs/planos/contratos, relatórios de avaliação, arquivo de estado e harness completos.

## 1. Como rodar

Pré-requisitos: Git, Docker + Docker Compose (e Node.js LTS 18+ apenas para o `make gates` rodar no host, opcional).

Comandos (todos a partir da raiz do repositório):

```bash
make up      # sobe tudo de um clone limpo: containers + migrations + seed
make gates   # roda os gates (testes automatizados + lint)
make down    # derruba tudo que a subida iniciou
make seed    # (re)carrega a seed — idempotente
```

`make up` deixa o produto acessível com a seed carregada, **sem nenhum outro passo**. `make down` encerra tudo (nenhum container do projeto continua rodando).

## 2. Endereços

| Serviço | Endereço |
|---|---|
| Produto (`$WEB`) | `http://localhost:3000` |
| API de parceiros (`$API`) | `http://localhost:3000/api/partner` |

## 3. Credenciais (da seed)

| Conta | E-mail | Senha |
|---|---|---|
| Organizador A | `org.a@catraca.test` | `organizer-a-pass` |
| Organizador B | `org.b@catraca.test` | `organizer-b-pass` |
| Participante | `participante@catraca.test` | `participante-pass` |

Chave de parceiro (`$KEY`): `catraca-partner-key` — enviada no cabeçalho `X-Api-Key` de toda rota da API.

> Contas de organizador vêm da seed (não há cadastro de organizador pelo produto).

## 4. Mapa dos artefatos

| Artefato | Caminho |
|---|---|
| PRD | [`docs/PRD.md`](docs/PRD.md) |
| Estado do projeto | [`docs/state.json`](docs/state.json) |
| Entrada dos agentes | [`AGENTS.md`](AGENTS.md) |
| Spec, plano, contrato e relatórios por feature | [`features/`](features/) |
| Harness (comandos + scripts) | [`Makefile`](Makefile), [`scripts/`](scripts/), [`docker-compose.yml`](docker-compose.yml) |
| Código do produto | [`app/`](app/) |

### Features

| ID | Feature | Regras | Spec / Plano / Contrato | Relatórios |
|---|---|---|---|---|
| F1 | Events & Catalog | R01–R04, R11 | `features/f1-events/` | `features/f1-events/reports/` |
| F2 | Accounts & Access | R13 | `features/f2-accounts/` | `features/f2-accounts/reports/` |
| F3 | Payment Gateway | R08, R11 | `features/f3-payment-gateway/` | `features/f3-payment-gateway/reports/` |
| F4 | Tickets & Purchase | R03, R05–R09, R11 | `features/f4-tickets/` | `features/f4-tickets/reports/` |
| F5 | Partner API | R02, R05–R07, R11 | `features/f5-partner-api/` | `features/f5-partner-api/reports/` |
| F6 | Check-in | R10 | `features/f6-check-in/` | `features/f6-check-in/reports/` |
| F7 | Dashboard | R12 | `features/f7-dashboard/` | `features/f7-dashboard/reports/` |

### Waves (todas paralelas)

| Wave | Features | Branches | PRs (merge no `main`) |
|---|---|---|---|
| W1 | F1, F2, F3 | `feat/f1-events`, `feat/f2-accounts`, `feat/f3-payment-gateway` | [#1](https://github.com/iarav/mba-ia-desafio-catraca-modo-agente/pull/1), [#2](https://github.com/iarav/mba-ia-desafio-catraca-modo-agente/pull/2), [#3](https://github.com/iarav/mba-ia-desafio-catraca-modo-agente/pull/3) |
| W2 | F4, F5 | `feat/f4-tickets`, `feat/f5-partner-api` | [#4](https://github.com/iarav/mba-ia-desafio-catraca-modo-agente/pull/4), [#5](https://github.com/iarav/mba-ia-desafio-catraca-modo-agente/pull/5) |
| W3 | F6, F7 | `feat/f6-check-in`, `feat/f7-dashboard` | [#6](https://github.com/iarav/mba-ia-desafio-catraca-modo-agente/pull/6), [#7](https://github.com/iarav/mba-ia-desafio-catraca-modo-agente/pull/7) |

> **Prova de paralelismo (W1):** os PRs #1/#2/#3 foram abertos em paralelo; os commits de cada feature estão intercalados no tempo — o primeiro commit de cada PR é anterior ao último commit dos outros. Verifique com `git log --format="%h %ad %s" --date=iso` (procure `feat(f1)`, `feat(f2)`, `feat(f3)` e seus `docs(...)`).

## 5. Decisões

- **Stack e por quê**: Node.js + TypeScript + Fastify + Prisma + PostgreSQL, tudo em container (`app/`). A máquina do avaliador tem só Linux/macOS + Docker + Node LTS; nada além do Node roda fora do container, e o gateway simulado não usa nenhuma chave real.
- **Como R07 é garantida sob concorrência**: reserva atômica de vaga — a compra roda em transação com `SELECT … FOR UPDATE` na linha do evento, conta `pending + confirmed` e só insere se `occupied < capacity`. O lock serializa compras simultâneas, provado pela rajada do passo 15 (30 concorrentes → exatamente 5×202 + 25×409) e por `app/test/purchase.test.ts`.
- **Como a resposta assíncrona do gateway foi implementada**: `setTimeout` in-process; o desfecho faz `UPDATE … WHERE status = 'pending'` (idempotente), então uma resposta tardia **nunca** altera `cancelled`/`refunded` (R11).
- **Como a avaliação foi isolada do implementador**: cada feature é avaliada por um subagente de contexto vazio, contra o contrato; o relatório é imutável após o commit.

## 6. Regras de entrega

Um projeto por repositório. As 7 features foram integradas à `main` por PRs (links na seção 4), que continuam visíveis no GitHub; as branches podem ser apagadas depois do merge.

---

## Fluxo do avaliador

Fluxo **público** de verificação final. `$WEB` e `$API` são os endereços da seção 2 e `$KEY` a chave da seção 3. As contas vêm da seed.

1. Clone o repositório em pasta vazia e rode `make up`. O produto fica acessível em `$WEB`, com a seed carregada, sem nenhum outro passo.
2. Como organizador A, crie o evento E1 (lotação 2, R$ 100, data no mês seguinte) **sem publicar**. Deslogado, a vitrine não mostra E1, e a listagem da API também não.
3. Ainda como A, tente criar um evento com a data de ontem: a criação é rejeitada.
4. Publique E1. Ele aparece na vitrine e na API com `availableSeats` 2 e `priceCents` 10000.
5. Crie uma conta de participante nova e, com ela, compre E1 na vitrine com o cartão `4000000000000001`. Em "Meus ingressos" o ingresso aparece pendente e, em até 5s, confirmado (código C1).
6. Compre E1 pela API com `4000000000000004` → `202` `pending` (ticketId `$T2`, code C2). A listagem passa a mostrar `availableSeats` 0.
7. Antes de 30s, uma compra de E1 pela API com `4000000000000001` responde `409 sold_out`, e a vitrine exibe "Ingressos esgotados".
8. Passados 45s, `$T2` está `declined` e E1 volta a `availableSeats` 1. Compre E1 pela API com `4000000000000001` (T3); em até 5s, T3 está `confirmed`.
9. Como A, tente reduzir a lotação de E1 para 1: rejeitado. Mude o preço para R$ 150 e a lotação para 3: aceito. Compre E1 pela API com `4000000000000001` (T4) e espere a confirmação. O painel mostra Confirmados 3, Pendentes 0, Check-ins 0, Vagas disponíveis 0, Receita R$ 350,00 e Estornados 0.
10. No check-in de E1: C1 → "Entrada liberada"; C1 de novo → "Ingresso já utilizado"; C2 → "Ingresso não confirmado"; `ZZZZZZZZ` → "Ingresso inválido para este evento". O painel passa a mostrar Check-ins 1.
11. Como organizador B, a lista não mostra E1 e o endereço da página de gestão de E1 não exibe dados. B cria e publica E2 (lotação 1, R$ 20), compra-o pela API com `4000000000000001` (C3). Como o participante da seed (e deslogado), o endereço de E1 tampouco exibe dados. De volta como A, C3 no check-in de E1 → "Ingresso inválido para este evento".
12. Como A, crie e publique E3 (lotação 5, R$ 50), compre com `4000000000000003` (T5) e logo depois com `4000000000000001` (T6, code C6). Espere T6 `confirmed` e, antes de 30s, cancele E3.
13. E3 sai da vitrine e da API; compra de E3 → `404 event_not_available`. Em até 10s, T6 está `refunded` e T5 `cancelled`. A página de gestão não permite editar E3.
14. Passados 45s, T5 segue `cancelled`. No check-in de E3, C6 → "Evento cancelado". O painel mostra Confirmados 0, Pendentes 0, Check-ins 0, Vagas disponíveis 0, Receita R$ 0,00 e Estornados 1.
15. Como A, crie e publique E4 (lotação 5, R$ 10) e dispare 30 compras simultâneas — a saída mostra exatamente 5×`202` e 25×`409`; em até 10s o painel mostra Confirmados 5 e Vagas 0. Repita com E5.
16. Nas três rotas da API, sem o cabeçalho e com chave errada → `401 unauthorized`. Compra com `"cardNumber":"123"` → `422 invalid_request`; ticketId inexistente → `404 ticket_not_found`.
17. Rode `make gates` (passa) e `make down` (nenhuma porta/container). Suba de novo: sobe sem erro e as credenciais continuam funcionando.
18. Pelo mapa, confira PRD, specs/planos/contratos, relatórios, estado, AGENTS.md e os PRs da wave paralela.

Os critérios de aceite detalhados (Ambiente e harness, Produto, API, Especificação, Avaliação e estado, Paralelismo e entrega) estão no PRD.
