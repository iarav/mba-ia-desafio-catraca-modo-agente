# Plan — f2-accounts

1. `auth.ts`: `SessionUser`, `getCurrentUser`, `requireLogin()`, `requireOrganizer()`.
2. `routes.ts`: `GET/POST /signup` (cria participante), `GET/POST /login`, `POST /logout`.
3. Registrar `registerAccountsRoutes(app)` em `features/index.ts`.
4. Garantir que a área de organizador (F1) usa `requireOrganizer` e filtra por `organizerId`.
5. Validar com o passo 11 do Fluxo do avaliador (isolamento entre organizadores e participante).
