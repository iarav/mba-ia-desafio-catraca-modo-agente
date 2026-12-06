import { prisma } from '../../db';
import { config } from '../../config';

export function isCardValid(cardNumber: string): boolean {
  return /^\d{16}$/.test(cardNumber);
}

export function cardLast4(cardNumber: string): string {
  return cardNumber.slice(-4);
}

export function cardOutcome(cardNumber: string): 'approved' | 'declined' {
  const last4 = cardLast4(cardNumber);
  return last4 === '0001' || last4 === '0003' ? 'approved' : 'declined';
}

export function cardDelayMs(cardNumber: string, fast = config.gatewayFast): number {
  const last4 = cardLast4(cardNumber);
  if (fast) return 10 + Math.floor(Math.random() * 90); // 10–100ms (testes)
  const slow = last4 === '0003' || last4 === '0004';
  if (slow) return 30000 + Math.floor(Math.random() * 10001); // 30–40s
  return 2000 + Math.floor(Math.random() * 3001); // 2–5s
}

// Agenda a resolução assíncrona do pagamento. O desfecho é idempotente e só
// transiciona um ingresso ainda pendente — estados terminais (cancelled/refunded)
// nunca são alterados por uma resposta tardia (R11).
export function submitPayment(ticketId: string, cardNumber: string): void {
  const outcome = cardOutcome(cardNumber);
  const delay = cardDelayMs(cardNumber);
  setTimeout(() => {
    resolvePayment(ticketId, outcome).catch((err) => console.error('gateway resolve error', err));
  }, delay);
}

export async function resolvePayment(ticketId: string, outcome: 'approved' | 'declined'): Promise<void> {
  const status = outcome === 'approved' ? 'confirmed' : 'declined';
  await prisma.ticket.updateMany({ where: { id: ticketId, status: 'pending' }, data: { status } });
}
