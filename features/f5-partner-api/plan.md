# Plan — f5-partner-api

1. `routes.ts`: `requireKey` (preHandler), `GET /api/partner/events`, `POST /api/partner/events/:id/purchases`, `GET /api/partner/tickets/:id`.
2. Reaproveitar `listPublishedEvents`/`availableSeats` (F1) e `purchase` (F4).
3. Registrar `registerPartnerRoutes(app)` em `features/index.ts`.
4. Validar com os passos 6–8, 12–13, 15–16 do Fluxo do avaliador.
