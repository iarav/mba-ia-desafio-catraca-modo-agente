# Spec — f4-tickets (Tickets & Purchase)

**Regras:** R03, R05, R06, R07, R08, R09, R11 (transição de ingressos) · **Consome:** F1, F2, F3 · **Provê:** compra, reserva atômica, ciclo de vida do ingresso, Meus ingressos.

## Decisões técnicas

- **Modelo** `Ticket`: `code` (único, 8 chars de um alfabeto sem ambíguos), `eventId`, `buyerEmail`, `userId` (nulo na compra por API), `status` (`pending | confirmed | declined | cancelled | refunded`), `checkedIn` (campo à parte), `priceCents` (snapshot), `cardLast4`.
- **R05 (leitura)** está em F1 (`occupiedSeats`/`availableSeats`); F4 detém a **escrita** e o invariante R07.
- **R06** a compra nasce `pending`, já ocupa vaga e responde sem esperar o gateway (`submitTicketPayment` agenda o gateway depois de confirmar a vaga).
- **R07 (reserva atômica)** `purchase` roda em transação com `SELECT ... FOR UPDATE` na linha do evento, conta `pending + confirmed` e só insere se `occupied < capacity`. O lock serializa compras simultâneas — provado por `test/purchase.test.ts` (30 concorrentes → exatamente a lotação).
- **R08** o desfecho vem de F3 (`resolvePayment`); `declined` não conta como ocupada, logo libera a vaga.
- **R09** `code` único; `GET /my-tickets` lista evento, status e código.
- **R11 (transição)** `transitionTicketsOnCancel`: `confirmed → refunded`, `pending → cancelled`, síncrono no `cancelEvent` (coordenado por F4, que chama `markEventCancelled` de F1).

## Arquivos

- `app/src/features/tickets/service.ts` — `purchase`, `myTickets`, `cancelEvent`, `transitionTicketsOnCancel`.
- `app/src/features/tickets/routes.ts` — compra na vitrine, Meus ingressos, cancelamento.
