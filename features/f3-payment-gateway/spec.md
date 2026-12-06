# Spec — f3-payment-gateway (Payment Gateway)

**Regras:** R08, R11 (imunidade à resposta tardia) · **Consome:** — · **Provê:** desfecho assíncrono e idempotente do pagamento.

## Decisões técnicas

- **Gateway simulado in-process** (`features/gateway/gateway.ts`), sem chave real — usa `setTimeout` para responder de forma assíncrona.
- **Decisão por final do cartão** (`cardOutcome`): `0001`/`0003` aprovam; `0002`/`0004` e demais recusam.
- **Atraso** (`cardDelayMs`): `0003`/`0004` em 30–40s; `0001`/`0002`/outros em 2–5s. Modo de teste: `GATEWAY_FAST=true` encurta para 10–100ms (o modo padrão — o do avaliador — segue o brief).
- **Cartão** (`isCardValid`): 16 dígitos; fora disso a compra é rejeitada antes de criar ingresso.
- **Idempotência / terminal-safe (R11)**: `resolvePayment` faz `updateMany({ where: { id, status: 'pending' }, data: { status } })`. Uma resposta que chegue depois do cancelamento não muda `cancelled`/`refunded`.

## Arquivos

- `app/src/features/gateway/gateway.ts` — `isCardValid`, `cardOutcome`, `cardDelayMs`, `submitPayment`, `resolvePayment`.
