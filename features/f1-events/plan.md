# Plan — f1-events

1. Modelar `Event` (e o schema base `User`/`Ticket`) em `prisma/schema.prisma`.
2. `service.ts`: `validateEventInput`, `listPublishedEvents`, `occupiedSeats`, `availableSeats`, `createEvent`, `updateEvent`, `publishEvent`, `markEventCancelled`.
3. `management.ts`: registry de seções da página de gestão.
4. `routes.ts`: vitrine (`GET /`), área do organizador (`GET /organizer`), criar evento (`GET/POST /organizer/events`), página de gestão (`GET /organizer/events/:id`), editar e publicar.
5. Registrar `registerEventsRoutes(app)` em `features/index.ts`.
6. Validar com os passos 2–4 e 9 do Fluxo do avaliador.
