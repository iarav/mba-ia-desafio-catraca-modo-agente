# Contract — f1-events

## Pré-requisitos de ambiente

`make up` (stack + seed). Credenciais: `org.a@catraca.test / organizer-a-pass` e `org.b@catraca.test / organizer-b-pass`.

## Itens verificáveis

1. **Rascunho fora da vitrine e da API** — criar evento sem publicar; `GET /` (deslogado) e `GET /api/partner/events` (com `X-Api-Key`) não o listam. **(R02)**
2. **Data passada rejeitada** — criar evento com `startsAt` de ontem retorna erro de validação. **(R01)**
3. **Campos inválidos rejeitados** — lotação `0` ou preço `0` são rejeitados. **(R01)**
4. **Publicado aparece** — publicar; o evento aparece na vitrine e na API com `availableSeats` e `priceCents` corretos. **(R02, XF-e5)**
5. **Lotação ≥ ocupadas** — com 3 ingressos ocupados, reduzir a lotação para 1 é rejeitado; aumentar é aceito. **(R03)**
6. **Página de gestão com URL própria** — `GET /organizer/events/:id` mostra nome/status e permite editar/publicar; cancelado não permite editar. **(R04, R11)**
7. **Isolamento** — como organizador B, `GET /organizer` não lista evento de A e `GET /organizer/events/:id` de A não exibe dados. **(XF-e1)**

## Mapeamento PRD → item

| Critério | Item |
|---|---|
| F1.A1 | 2, 3 |
| F1.A2 | 1, 4 |
| F1.A3 | 5 |
| F1.A4 | 6 |
| F1.A5 | 6 |
| XF-e1 | 7 |
| XF-e2 | 4 (efetivado em F4) |
| XF-e9 | 6 (painel em F7) |
