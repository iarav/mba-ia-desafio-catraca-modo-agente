# Contract — f4-tickets

## Pré-requisitos de ambiente

`make up`. Conta participante (ou criar nova via `/signup`), evento publicado.

## Itens verificáveis

1. **Ocupação (R05)** — `availableSeats = lotação − (pending + confirmed)`; compra pendente ocupa vaga imediatamente e recusa libera. **(R05)**
2. **Compra nasce pendente e responde sem esperar** — `POST /events/:id/purchase` (vitrine) e a API respondem sem aguardar o gateway; ingresso aparece `pending`. **(R06)**
3. **Concorrência (R07)** — em evento lotação 5, 30 compras simultâneas pela API resultam em exatamente 5×`202` e 25×`409`; repetir em outro evento. **(R07)**
4. **Código único + Meus ingressos** — `GET /my-tickets` mostra evento, status e código. **(R09, XF-e3)**
5. **Preço vigente** — compra com preço R$100, mudança para R$150, nova compra: receita reflete 100 + 150 por ingresso, não o preço atual. **(R03, R12)**
6. **Cancelamento transiciona ingressos** — ao cancelar, `confirmed → refunded` e `pending → cancelled` em ≤10s. **(R11, XF-e6)**

## Mapeamento PRD → item

| Critério | Item |
|---|---|
| F4.A1 | 1 |
| F4.A2 | 2 |
| F4.A3 | 3 |
| F4.A4 | 1, 2 (desfecho em F3) |
| F4.A5 | 4 |
| F4.A6 | 6 |
| F4.A7 | 5 |
| XF-e2 | 2 |
| XF-e3 | 4 |
| XF-e4 | 2 (via F3) |
| XF-e6 | 6 |
| XF-e8 | 4 (checkedIn em F6) |
| XF-e10 | 5 (painel em F7) |
