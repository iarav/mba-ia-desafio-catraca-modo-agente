# Contract — f6-check-in

## Pré-requisitos de ambiente

`make up`. Evento publicado com ingressos em vários estados e evento cancelado.

## Itens verificáveis

1. **Lista ordenada** — na página de gestão: código inexistente → *Ingresso inválido para este evento*; de outro evento → idem; `declined`/`pending` → *Ingresso não confirmado*; `confirmed` já usado → *Ingresso já utilizado*; `confirmed` novo → *Entrada liberada*. **(R10)**
2. **Evento cancelado** — código válido em evento cancelado → *Evento cancelado* (mensagem no lugar do campo, se o campo não aparecer). **(R10, XF-e7)**
3. **`checkedIn` à parte** — após *Entrada liberada*, o painel passa a contar Check-ins; o status do ingresso não muda. **(R10, XF-e8)**

## Mapeamento PRD → item

| Critério | Item |
|---|---|
| F6.A1 | 1 |
| F6.A2 | 2 |
| F6.A3 | 3 |
| XF-e7 | 2 |
| XF-e8 | 1, 3 |
