# Spec — f1-events (Events & Catalog)

**Regras:** R01, R02, R03, R04, R11 (lado evento) · **Consome:** F2 · **Provê:** ciclo de vida de evento, vitrine, página de gestão, leitura de vagas.

## Decisões técnicas

- **Modelo** `Event` (Prisma): `name`, `startsAt` (DateTime), `location`, `capacity` (Int ≥ 1), `priceCents` (Int > 0), `status` (`draft | published | cancelled`), `organizerId` → `User`. F1 é dono do schema base (também declara `User` e `Ticket`, usados pelas demais features).
- **R01** validado em `validateEventInput` (criar e editar): data de início no futuro, lotação inteiro ≥ 1, preço > 0.
- **R02** evento nasce `draft`; a vitrine (`GET /`) e a listagem da API (via F5) leem apenas `status == published`.
- **R03** `updateEvent` rejeita lotação menor que as vagas ocupadas (consulta `occupiedSeats`); mudança de preço não retroage — o snapshot de preço fica no ingresso (F4).
- **R04** página de gestão em `GET /organizer/events/:id` (URL própria por evento). O shell é renderizado por F1; as seções de F6 (check-in) e F7 (painel) entram via registry.
- **Shell extensível** (`features/events/management.ts`): `addManagementSection(renderer)` + `renderManagementSections(ctx)`. F1 não importa F6/F7 estaticamente — eles se registram (mantém o grafo acíclico).
- **R11 (lado evento)** `markEventCancelled(eventId)`: só de `published` para `cancelled`, irreversível. O endpoint de cancelamento é coordenado por F4, que chama `markEventCancelled` + transição de ingressos.

## Arquivos

- `app/src/features/events/service.ts` — regras de evento e leitura de vagas.
- `app/src/features/events/routes.ts` — vitrine, área do organizador, criação, edição, publicação, página de gestão.
- `app/src/features/events/management.ts` — registry de seções da página de gestão.
