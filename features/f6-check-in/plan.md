# Plan — f6-check-in

1. `service.ts`: `checkinMessage` (lista ordenada) e `checkin` (consulta ingresso por código, marca `checkedIn`).
2. `routes.ts`: `POST /organizer/events/:id/checkin` + `addManagementSection` para renderizar o formulário.
3. Registrar `registerCheckinRoutes(app)` em `features/index.ts`.
4. Teste `test/checkin.test.ts` e validar passos 10–11, 14 do Fluxo do avaliador.
