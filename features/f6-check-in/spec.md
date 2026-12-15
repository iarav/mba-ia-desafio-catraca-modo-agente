# Spec — f6-check-in (Check-in)

**Regras:** R10 · **Consome:** F1, F4 · **Provê:** check-in por código na página de gestão.

## Decisões técnicas

- **Função pura `checkinMessage(eventStatus, ticket, eventId)`** implementa a lista ordenada de R10: (1) código inexistente/outro evento → *Ingresso inválido para este evento*; (2) evento cancelado → *Evento cancelado*; (3) não confirmado → *Ingresso não confirmado*; (4) já passou → *Ingresso já utilizado*; (5) senão → *Entrada liberada* (e marca `checkedIn`).
- **`checkedIn` é campo à parte** (não é status): `POST /organizer/events/:id/checkin` marca `checkedIn = true` apenas no caso "Entrada liberada".
- **Seção na página de gestão** via `addManagementSection` (registry de F1): formulário de código + mensagem de resultado (via `?checkinMessage=`).

## Arquivos

- `app/src/features/checkin/service.ts` — `checkinMessage`, `checkin`.
- `app/src/features/checkin/routes.ts` — rota POST e seção da página de gestão.
