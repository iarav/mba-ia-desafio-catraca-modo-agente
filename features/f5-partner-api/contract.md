# Contract — f5-partner-api

## Pré-requisitos de ambiente

`make up`. Chave `catraca-partner-key` (README).

## Itens verificáveis

1. **Contrato fixo** — as três rotas retornam exatamente os campos, status HTTP e códigos de erro do brief. **(R02, R05, R06, R09)**
2. **401 sem chave** — as três rotas respondem `401 {"error":"unauthorized"}` sem `X-Api-Key` ou com chave inválida. **(contrato)**
3. **Ordem de erros da compra** — `422 invalid_request` (corpo/cartão/e-mail), `404 event_not_available` (rascunho/inexistente/cancelado), `409 sold_out`. **(R07, R11)**
4. **Compra conta como a da vitrine** — compra pela API ocupa vaga, aparece no painel, no check-in e no cancelamento. **(R06, XF-e6)**
5. **Listagem reflete eventos** — `GET /api/partner/events` lista só publicados não cancelados, com `availableSeats` (R05) e `priceCents`. **(XF-e5)**

## Mapeamento PRD → item

| Critério | Item |
|---|---|
| F5.A1 | 1, 5 |
| F5.A2 | 1 |
| F5.A3 | 1 |
| F5.A4 | 2 |
| F5.A5 | 3 |
| F5.A6 | 4 |
| XF-e5 | 5 |
| XF-e6 | 4 |
