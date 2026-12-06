# PRD — Catraca

> Produto: venda de ingressos para eventos pequenos (shows em bar, workshops, meetups).
> Fonte de verdade do *que* existe: o **brief** (regras R01–R13), o **gateway simulado** e o **contrato fixo da API de parceiros** — ver `docs/.desafio.md` e o Fluxo do avaliador no `README.md`.
> Fonte de verdade de *como* é verificado: o Fluxo do avaliador (18 passos públicos).

Este documento conecta as features do MVP: o que cada uma provê, o que consome, o grafo de dependências, as waves, os critérios de aceite por feature e os critérios cross-feature. Cada regra R01–R13 é citada em pelo menos um critério (matriz de rastreabilidade ao final).

---

## 1. Conceitos do domínio

| Termo | Definição |
|---|---|
| **Visitante** | Sem login; vê apenas a vitrine de eventos. |
| **Participante** | Cria a própria conta (nome, e-mail, senha); entra, sai, compra ingressos e vê os próprios ingressos. |
| **Organizador** | Não se cadastra pelo produto; contas vêm da seed. Cria e opera os próprios eventos. |
| **Parceiro** | Sistema externo que vende pela API de parceiros, autenticado por chave (`X-Api-Key`). |
| **Evento** | Tem nome, início (data/hora no futuro), local, lotação (inteiro ≥ 1) e preço (R$ > 0). Nasce rascunho. |
| **Status do evento** | `draft` → `published` → `cancelled` (cancelamento irreversível). |
| **Status do ingresso** | `pending`, `confirmed`, `declined`, `cancelled`, `refunded` — rótulos da interface e valores na API. |
| **`checkedIn`** | Campo à parte do status: indica que o ingresso passou pelo check-in. |
| **Vaga ocupada** | Ingressos `pending` + `confirmed` (R05). |
| **Vaga disponível** | `lotação − vagas ocupadas`; em evento cancelado, zero (R05). |
| **Preço vigente** | Preço do evento no momento de cada compra (snapshot), usado na receita (R03, R12). |
| **Canal** | `vitrine` (participante logado) ou `API` (parceiro). Ambos valem para lotação, painel, check-in e cancelamento. |

---

## 2. Visão geral das features

| ID | Feature | Regras primárias |
|---|---|---|
| **F1** | Events & Catalog | R01, R02, R03, R04, R11 (lado evento) |
| **F2** | Accounts & Access | R13 |
| **F3** | Payment Gateway | R08, R11 (imunidade à resposta tardia) |
| **F4** | Tickets & Purchase | R03, R05, R06, R07, R08, R09, R11 (transição de ingressos) |
| **F5** | Partner API | R02, R05, R06, R07, R11 (superfície da API) |
| **F6** | Check-in | R10 |
| **F7** | Dashboard | R12 |

> O mapeamento "primário" indica qual feature **dona** de cada regra no seu contrato. Regras compartilhadas (R02, R03, R05, R06, R07, R08, R11) também são citadas nos critérios cross-feature das features que as consomem.

---

## 3. Provê / consome por feature

### F1 — Events & Catalog (Eventos e catálogo)
- **Provê**: cadastro e ciclo de vida de eventos (criar rascunho, editar, publicar, cancelar irreversível); validação de R01 (campos, data futura) e R03 (lotação ≥ ocupadas); vitrine (eventos publicados e não cancelados); página de gestão com URL própria; estado do evento (`draft`/`published`/`cancelled`) consumido pelas demais features.
- **Consome**: F2 — identidade e posse do organizador (R13: só opera os próprios eventos).

### F2 — Accounts & Access (Contas e acesso)
- **Provê**: autenticação e autorização com papéis (`visitor`, `participant`, `organizer`); criação de conta de participante; contas de organizador vindas da seed; escopo de posse — um organizador só vê/opera os próprios eventos, inclusive via URL direta.
- **Consome**: — (fundação).

### F3 — Payment Gateway (Gateway de pagamento)
- **Provê**: envio da cobrança ao gateway **simulado** (sem chave real); decisão pelo final do cartão (`0001`/`0002` aprova/recusa em 2–5s; `0003`/`0004` em 30–40s; demais recusam em 2–5s); callback **idempotente** que resolve `pending → confirmed|declined` e **nunca altera** ingresso em estado terminal (`cancelled`/`refunded`).
- **Consome**: — (adaptador sobre uma referência de pagamento criada por F4). A **resposta** do gateway é consumida por F4 (e, via F4, por F5).

### F4 — Tickets & Purchase (Ingressos e compra)
- **Provê**: criação de compra (um ingresso por compra, nasce `pending`, **ocupa vaga imediatamente**, responde sem esperar o gateway — R06); **reserva atômica de vaga** sob concorrência (R07); código único do ingresso (R09); ciclo de vida do ingresso (`pending → confirmed|declined`; `confirmed → refunded` e `pending → cancelled` no cancelamento do evento — R08/R11); liberação de vaga em `declined`; *Meus ingressos* (evento, status, código); snapshot de preço na compra (R03/R12).
- **Consome**: F1 (evento publicado, lotação, preço), F2 (identidade do participante), F3 (resultado do pagamento).

### F5 — Partner API (API de parceiros)
- **Provê**: contrato HTTP fixo das três rotas — `GET /api/partner/events`, `POST /api/partner/events/{id}/purchases`, `GET /api/partner/tickets/{id}`; autenticação por `X-Api-Key` (401 `unauthorized` sem/ com chave inválida); ordem de erros da compra (422 `invalid_request` → 404 `event_not_available` → 409 `sold_out`); consulta de ingresso de qualquer canal. Compras pela API **não** ficam vinculadas a conta de participante.
- **Consome**: F1 (eventos à venda), F4 (mesmo caminho de compra/ingresso), F3 (via F4).

### F6 — Check-in
- **Provê**: leitura de código de ingresso na página de gestão; aplicação da **lista ordenada** de R10; marcação do campo `checkedIn`; mensagens exatas.
- **Consome**: F1 (estado do evento — cancelado), F4 (ingresso: `confirmed`, `checkedIn`, pertencimento ao evento).

### F7 — Dashboard (Painel)
- **Provê**: painel na página de gestão com os seis números de R12: Confirmados, Pendentes, Check-ins, Vagas disponíveis, Receita, Estornados.
- **Consome**: F1 (evento), F4 (ingressos + preço vigente por compra).

---

## 4. Grafo de dependências

Convenção: a seta `A → B` significa "**A consome** o que **B provê**" (A depende de B).

```mermaid
graph TD
  F2[F2 Accounts & Access] --> F1[F1 Events & Catalog]
  F1 --> F4[F4 Tickets & Purchase]
  F2 --> F4
  F3[F3 Payment Gateway] --> F4
  F1 --> F5[F5 Partner API]
  F4 --> F5
  F1 --> F6[F6 Check-in]
  F4 --> F6
  F1 --> F7[F7 Dashboard]
  F4 --> F7
```

Arestas (consumidor → provedor):

| Aresta | Consumidor | Provedor |
|---|---|---|
| e1 | F1 | F2 |
| e2 | F4 | F1 |
| e3 | F4 | F2 |
| e4 | F4 | F3 |
| e5 | F5 | F1 |
| e6 | F5 | F4 |
| e7 | F6 | F1 |
| e8 | F6 | F4 |
| e9 | F7 | F1 |
| e10 | F7 | F4 |

---

## 5. Waves

| Wave | Features | Modo | Justificativa |
|---|---|---|---|
| **W1** | F1, F2, F3 | **paralela** (3 features) | Fundação. F2 e F3 são independentes; F1 consome F2 **por contrato** (branches separadas, integradas por PRs). É a wave usada como prova de paralelismo. |
| **W2** | F4, F5 | **paralela** (2 features) | Ambas consomem W1; F5 consome F4 por contrato. |
| **W3** | F6, F7 | **paralela** (2 features) | Ambas consomem F1 + F4. |

> A regra de ouro do handoff: features de uma mesma wave desenvolvem-se em paralelo contra o **contrato** do que consomem, não contra a implementação. A integração acontece no merge dos PRs; conflito de merge faz parte do jogo.

---

## 6. Critérios de aceite por feature

### F1 — Events & Catalog
- **F1.A1** Criar evento exige nome, data/hora de início, local, lotação (inteiro ≥ 1) e preço (R$ > 0); a data de início precisa estar no futuro, tanto ao criar quanto ao editar; data no passado é rejeitada. **(R01)**
- **F1.A2** Todo evento nasce como rascunho; apenas evento publicado e não cancelado aparece na vitrine e na listagem da API de parceiros e aceita compras. **(R02)**
- **F1.A3** A lotação nunca fica menor que as vagas ocupadas; aumentar é aceito. Mudança de preço vale só para compras feitas depois dela. **(R03)**
- **F1.A4** Cada evento tem uma página de gestão com endereço (URL) próprio, onde o organizador edita, publica, cancela, faz o check-in e vê o painel. **(R04)**
- **F1.A5** O organizador pode cancelar um evento publicado; o cancelamento é irreversível — o evento sai da vitrine e da API, não vende mais e não pode ser editado nem republicado. **(R11, lado evento)**

### F2 — Accounts & Access
- **F2.A1** Visitante navega a vitrine sem login; participante cria a própria conta (nome, e-mail, senha), entra e sai; organizador não se cadastra pelo produto (contas vêm da seed). **(R13, papéis)**
- **F2.A2** Na área de organizador, cada organizador só vê e opera os próprios eventos, inclusive quando acessa diretamente a URL da página de gestão de um evento de outro organizador. Participante e visitante não acessam a área de organizador. **(R13)**

### F3 — Payment Gateway
- **F3.A1** O gateway é simulado e responde conforme o final do cartão: `0001` aprova (2–5s), `0002` recusa (2–5s), `0003` aprova (30–40s), `0004` recusa (30–40s), demais recusam (2–5s). Cartão sem 16 dígitos rejeita a compra antes de criar ingresso. **(R08, contrato do gateway)**
- **F3.A2** A resposta do gateway resolve o ingresso `pending`: aprovação → `confirmed`; recusa → `declined`. **(R08)**
- **F3.A3** Uma resposta do gateway que chegue depois do cancelamento não muda o status de nenhum ingresso (`cancelled`/`refunded` são terminais). **(R11)**

### F4 — Tickets & Purchase
- **F4.A1** Vagas ocupadas = ingressos pendentes + confirmados; vagas disponíveis = lotação − ocupadas; em evento cancelado, zero. **(R05)**
- **F4.A2** Cada compra é de um ingresso, feita na vitrine ou pela API; nasce `pending`, já ocupa vaga e é respondida sem esperar o gateway. **(R06)**
- **F4.A3** Sem vaga disponível, a compra é recusada: a vitrine exibe *Ingressos esgotados* e a API responde `sold_out`. As vagas ocupadas nunca passam da lotação, nem com compras simultâneas. **(R07)**
- **F4.A4** Aprovação confirma o ingresso; recusa libera a vaga. **(R08)**
- **F4.A5** Cada ingresso tem um código único usado no check-in; em *Meus ingressos* o participante vê evento, status e código de cada ingresso comprado. **(R09)**
- **F4.A6** No cancelamento do evento, confirmados → `refunded` e pendentes → `cancelled` em até 10 segundos. **(R11, transição de ingressos)**
- **F4.A7** A receita usa o preço vigente no momento de cada compra (snapshot), nunca o preço atual do evento. **(R03, R12 — consumido por F7)**

### F5 — Partner API
- **F5.A1** `GET /api/partner/events` lista eventos publicados e não cancelados com `id`, `name`, `startsAt`, `priceCents` e `availableSeats` (R05). **(R02, R05)**
- **F5.A2** `POST /api/partner/events/{id}/purchases` cria um ingresso `pending` com `ticketId`, `code`, `status`; responde `202` sem esperar o gateway. **(R06)**
- **F5.A3** `GET /api/partner/tickets/{id}` retorna `ticketId`, `code`, `eventId`, `status`, `checkedIn` para ingresso de qualquer canal; inexistente → 404 `ticket_not_found`. **(R05, R09)**
- **F5.A4** As três rotas exigem `X-Api-Key`; sem ela ou com chave inválida → 401 `unauthorized`. **(contrato fixo)**
- **F5.A5** Erros da compra nesta ordem: corpo inválido → 422 `invalid_request`; evento inexistente/em rascunho/cancelado → 404 `event_not_available`; falta de vaga → 409 `sold_out`. **(R07, R11)**
- **F5.A6** Compras pela API não ficam vinculadas a contas de participante, mas valem para lotação, painel, check-in e cancelamento como as da vitrine. **(R06)**

### F6 — Check-in
- **F6.A1** Na página de gestão, o organizador informa o código; a primeira situação verdadeira da lista, na ordem, define a mensagem: (1) código inexistente/outro evento → *Ingresso inválido para este evento*; (2) evento cancelado → *Evento cancelado*; (3) não confirmado → *Ingresso não confirmado*; (4) já passou → *Ingresso já utilizado*; (5) senão → *Entrada liberada*. **(R10)**
- **F6.A2** Em evento cancelado, a mensagem *Evento cancelado* pode aparecer no lugar do campo de check-in; se o campo continuar disponível, vale a lista de R10. **(R10)**
- **F6.A3** Check-in válido marca `checkedIn` e é idempotente (não libera entrada duas vezes). **(R10)**

### F7 — Dashboard
- **F7.A1** O painel mostra, na página de gestão do evento: Confirmados (confirmados, inclusive os que passaram pelo check-in), Pendentes, Check-ins (confirmados que passaram), Vagas disponíveis (R05), Receita (soma do valor pago pelos confirmados, preço vigente por compra) e Estornados. **(R12)**

---

## 7. Critérios cross-feature

Cada dependência do grafo tem pelo menos um critério que comprova que o que uma feature provê chega e funciona na que consome.

| ID | Aresta | Critério | Regras |
|---|---|---|---|
| **XF-e1** | F1→F2 | Como organizador A, a lista da área de organizador e a página de gestão só mostram eventos do próprio organizador; a URL direta de um evento de outro organizador não exibe dados dele (id na URL não conta). | R13 |
| **XF-e2** | F4→F1 | Só evento publicado e não cancelado aceita compra; a compra consome lotação e preço **vigentes** do evento no instante da compra. | R02, R03, R05 |
| **XF-e3** | F4→F2 | O ingresso comprado pela vitrine aparece em *Meus ingressos* do participante logado (evento, status e código). | R09 |
| **XF-e4** | F4→F3 | Aprovação do gateway (cartão final `0001`) confirma o ingresso em ≤ 5s; recusa (final `0002`/`0004`) libera a vaga. | R08 |
| **XF-e5** | F5→F1 | A listagem da API de parceiros reflete exatamente os eventos publicados não cancelados, com `availableSeats` e `priceCents` do evento. | R02, R05 |
| **XF-e6** | F5→F4 | Compra pela API conta na lotação, no painel, no check-in e no cancelamento exatamente como a da vitrine (mesma vaga, mesmos números, mesmo comportamento no cancelamento). | R05, R06, R07, R11 |
| **XF-e7** | F6→F1 | Em evento cancelado, o check-in exibe *Evento cancelado* (ou a mensagem aparece no lugar do campo). | R10, R11 |
| **XF-e8** | F6→F4 | O check-in lê o estado do ingresso (`confirmed` + campo `checkedIn`) e produz as mensagens exatas da lista de R10; código de outro evento é rejeitado. | R10 |
| **XF-e9** | F7→F1 | O painel vive na página de gestão do evento e reflete os números daquele evento (não de outro). | R04, R12 |
| **XF-e10** | F7→F4 | Cada número do painel bate com o estado dos ingressos; a receita é a soma dos valores confirmados com o preço vigente de cada compra. | R12 |

---

## 8. Rastreabilidade R01–R13

Cada regra do brief é citada em pelo menos um critério (feature ou cross-feature).

| Regra | Critérios que a citam |
|---|---|
| R01 | F1.A1 |
| R02 | F1.A2, XF-e2, XF-e5 |
| R03 | F1.A3, F4.A7, XF-e2 |
| R04 | F1.A4, XF-e9 |
| R05 | F4.A1, F5.A1, F5.A3, XF-e2, XF-e5, XF-e6 |
| R06 | F4.A2, F5.A2, F5.A6, XF-e6 |
| R07 | F4.A3, F5.A5, XF-e6 |
| R08 | F3.A1, F3.A2, F4.A4, XF-e4 |
| R09 | F4.A5, F5.A3, XF-e3 |
| R10 | F6.A1, F6.A2, F6.A3, XF-e7, XF-e8 |
| R11 | F1.A5, F3.A3, F4.A6, F5.A5, XF-e6, XF-e7 |
| R12 | F4.A7, F7.A1, XF-e9, XF-e10 |
| R13 | F2.A1, F2.A2, XF-e1 |

---

## 9. Fora de escopo

- Deploy e qualquer ambiente além do local.
- Gateway de pagamento real, e-mail e notificações.
- App mobile e qualidade visual (nenhum critério avalia design).
- Cadastro de organizador pelo produto (contas vêm da seed).
- Mais de um ingresso por compra, mapa de assentos, cancelamento ou transferência de ingresso pelo participante.
- Atualização em tempo real (recarregar a página para ver o status novo basta).
- Fuso horário (qualquer um; o fluxo usa datas com pelo menos um dia de folga).

---

## 10. Nota técnica (resumo)

- **Stack** (detalhada no `README.md` e nas specs): Node.js + TypeScript + Fastify + Prisma + PostgreSQL, tudo no container `app`; gateway simulado *in-process* (sem chave real).
- **R07 sob concorrência**: reserva atômica de vaga (transação/`SELECT … FOR UPDATE`), provada pela rajada do passo 15 do Fluxo do avaliador repetida em eventos novos.
- **Resposta assíncrona do gateway**: callback idempotente que não altera ingresso em estado terminal (`cancelled`/`refunded`).
- **Avaliação isolada**: cada feature é avaliada por um agente de contexto separado contra o contrato; o relatório é imutável após o commit.
