# Spec — f5-partner-api (Partner API)

**Regras:** R02, R05, R06, R07, R11 (superfície da API) · **Consome:** F1, F4 (e F3 via F4) · **Provê:** contrato HTTP fixo da API de parceiros.

## Decisões técnicas

- **Autenticação** por `X-Api-Key` comparado a `PARTNER_KEY` (default `catraca-partner-key`); sem/ com chave inválida → `401 {"error":"unauthorized"}`.
- **Três rotas** com contrato fixo:
  - `GET /api/partner/events` → eventos publicados não cancelados, com `id`, `name`, `startsAt` (ISO), `priceCents`, `availableSeats`.
  - `POST /api/partner/events/:id/purchases` → valida corpo, cria ingresso `pending`, responde `202 {ticketId, code, status}`.
  - `GET /api/partner/tickets/:id` → `{ticketId, code, eventId, status, checkedIn}`; inexistente → `404`.
- **Ordem de erros da compra** (após a chave): corpo inválido → `422 invalid_request`; evento inexistente/rascunho/cancelado → `404 event_not_available`; sem vaga → `409 sold_out`.
- **Compras da API desvinculadas de conta** (`userId = null`), mas valem para lotação/painel/check-in/cancelamento como as da vitrine.

## Arquivos

- `app/src/features/partner/routes.ts` — as três rotas e `requireKey`.
