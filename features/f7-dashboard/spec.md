# Spec — f7-dashboard (Dashboard)

**Regras:** R12 · **Consome:** F1, F4 · **Provê:** painel na página de gestão.

## Decisões técnicas

- **`dashboardFor(eventId)`** agrega sobre os ingressos:
  - Confirmados = `count(status=confirmed)` (inclui os que passaram pelo check-in);
  - Pendentes = `count(status=pending)`;
  - Check-ins = `count(status=confirmed AND checkedIn=true)`;
  - Vagas disponíveis = `lotação − (pending + confirmed)` (0 se cancelado);
  - Receita = `sum(priceCents)` dos `confirmed` (snapshot de preço por compra — R12);
  - Estornados = `count(status=refunded)`.
- **Seção na página de gestão** via `addManagementSection` (registry de F1).

## Arquivos

- `app/src/features/dashboard/service.ts` — `dashboardFor`, `registerDashboardSection`.
