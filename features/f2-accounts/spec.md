# Spec — f2-accounts (Accounts & Access)

**Regras:** R13 · **Consome:** — · **Provê:** autenticação, papéis e isolamento de organizador.

## Decisões técnicas

- **Sessão** assinada via `@fastify/secure-session` (cookie httpOnly). A chave vem de `SESSION_KEY` (hex, 64 chars → `Buffer.from(..., 'hex')` = 32 bytes).
- **Senha** com `crypto.scryptSync` (sem dependência nativa): `salt:hash` em `passwordHash`.
- **Papéis**: `participant` e `organizer` (coluna `role`). Organizador não se cadastra — contas vêm da seed (`scripts/seed.sh`).
- **Helpers** (`features/accounts/auth.ts`): `getCurrentUser(req)`, e factories `requireLogin()` / `requireOrganizer()` usadas como `preHandler` (redirecionam para `/login` ou 403).
- **R13** é garantido em dois níveis: a listagem (`GET /organizer`) filtra por `organizerId` do usuário logado, e a página de gestão (`GET /organizer/events/:id`) busca por `findFirst({ where: { id, organizerId } })` — URL direta de evento alheio retorna 404 sem dados.

## Arquivos

- `app/src/features/accounts/auth.ts` — sessão, `getCurrentUser`, `requireLogin`, `requireOrganizer`.
- `app/src/features/accounts/routes.ts` — signup, login, logout.
