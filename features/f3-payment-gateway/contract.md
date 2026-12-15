# Contract — f3-payment-gateway

## Pré-requisitos de ambiente

`make up` (gateway simulado em modo padrão). Para testes locais rápidos, `GATEWAY_FAST=true`.

## Itens verificáveis

1. **Cartão 16 dígitos** — cartão fora do formato é rejeitado antes de criar ingresso (API responde `422 invalid_request`). **(R08, contrato)**
2. **Aprovação rápida** — cartão `...0001` confirma o ingresso em ≤ 5s (recarregando a página/consultando o ticket). **(R08, XF-e4)**
3. **Recusa** — cartão `...0002` (2–5s) e `...0004` (30–40s) deixam o ingresso `declined` e liberam a vaga. **(R08, XF-e4)**
4. **Aprovação lenta** — cartão `...0003` aprova em 30–40s. **(R08)**
5. **Resposta tardia não altera terminal** — após cancelar o evento, um ingresso `cancelled`/`refunded` segue inalterado mesmo depois que o timer do gateway dispara (passados 45s). **(R11)**

## Mapeamento PRD → item

| Critério | Item |
|---|---|
| F3.A1 | 1, 4 |
| F3.A2 | 2, 3 |
| F3.A3 | 5 |
| XF-e4 | 2, 3 |
