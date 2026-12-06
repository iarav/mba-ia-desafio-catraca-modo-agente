# Plan — f3-payment-gateway

1. `gateway.ts`: `isCardValid`, `cardLast4`, `cardOutcome`, `cardDelayMs`.
2. `submitPayment(ticketId, cardNumber)`: agenda `resolvePayment` com o atraso do final do cartão.
3. `resolvePayment`: `updateMany` condicionado a `status: 'pending'` (idempotente e terminal-safe).
4. Teste unitário `test/gateway.test.ts` (desfecho, validação de 16 dígitos, faixas de atraso).
5. Validar com os passos 5–8, 12–14 do Fluxo do avaliador (confirmação ≤5s, recusa, resposta tardia após cancelamento).
