import { prisma } from '../../db';
import { isCardValid, cardLast4, submitPayment } from '../gateway/gateway';
import * as events from '../events/service';

function generateCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}

export type PurchaseResult =
  | { error: 'invalid_card' | 'event_not_found' | 'event_not_available' | 'sold_out' }
  | { ticket: { id: string; code: string; status: string } };

// Reserva atômica de vaga (R07): o SELECT ... FOR UPDATE serializa compras
// concorrentes sobre a linha do evento, garantindo que as vagas ocupadas nunca
// passem da lotação.
export async function purchase(input: {
  eventId: string;
  buyerEmail: string;
  userId?: string | null;
  cardNumber: string;
}): Promise<PurchaseResult> {
  if (!isCardValid(input.cardNumber)) return { error: 'invalid_card' };
  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw<Array<{ capacity: number; status: string; priceCents: number }>>`
        SELECT "capacity", "status", "priceCents" FROM "Event" WHERE "id" = ${input.eventId} FOR UPDATE`;
      const ev = rows[0];
      if (!ev) return { error: 'event_not_found' as const };
      if (ev.status !== 'published') return { error: 'event_not_available' as const };
      const occupied = await tx.ticket.count({
        where: { eventId: input.eventId, status: { in: ['pending', 'confirmed'] } },
      });
      if (occupied >= ev.capacity) return { error: 'sold_out' as const };
      const ticket = await tx.ticket.create({
        data: {
          code: generateCode(),
          eventId: input.eventId,
          buyerEmail: input.buyerEmail,
          userId: input.userId ?? null,
          status: 'pending',
          priceCents: ev.priceCents,
          cardLast4: cardLast4(input.cardNumber),
        },
      });
      return { ticket: { id: ticket.id, code: ticket.code, status: ticket.status } };
    },
    { timeout: 20000 },
  );
}

export function submitTicketPayment(ticketId: string, cardNumber: string): void {
  submitPayment(ticketId, cardNumber);
}

export function myTickets(userId: string) {
  return prisma.ticket.findMany({ where: { userId }, include: { event: true }, orderBy: { createdAt: 'desc' } });
}

export async function transitionTicketsOnCancel(eventId: string): Promise<void> {
  await prisma.ticket.updateMany({ where: { eventId, status: 'confirmed' }, data: { status: 'refunded' } });
  await prisma.ticket.updateMany({ where: { eventId, status: 'pending' }, data: { status: 'cancelled' } });
}

// Fluxo de cancelamento (R11), coordenado por F4: marca o evento cancelado (F1)
// e transiciona os ingressos. Síncrono — termina bem antes dos 10s.
export async function cancelEvent(organizerId: string, eventId: string) {
  const ev = await prisma.event.findFirst({ where: { id: eventId, organizerId } });
  if (!ev) return { error: 'not_found' as const };
  if (ev.status !== 'published') return { error: 'invalid_status' as const };
  await events.markEventCancelled(eventId);
  await transitionTicketsOnCancel(eventId);
  return { ok: true as const };
}
