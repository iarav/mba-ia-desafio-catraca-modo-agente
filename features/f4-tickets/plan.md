# Plan — f4-tickets

1. `service.ts`: `generateCode`, `purchase` (transação + `FOR UPDATE`), `submitTicketPayment`, `myTickets`, `transitionTicketsOnCancel`, `cancelEvent`.
2. `routes.ts`: `POST /events/:id/purchase`, `GET /my-tickets`, `POST /organizer/events/:id/cancel`.
3. Registrar `registerTicketsRoutes(app)` em `features/index.ts`.
4. Teste `test/purchase.test.ts` (rajada R07) e validar passos 5–9, 12–15 do Fluxo do avaliador.
