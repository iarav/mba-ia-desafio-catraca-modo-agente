import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../../db';
import { config } from '../../config';
import { isCardValid } from '../gateway/gateway';
import * as events from '../events/service';
import * as tickets from '../tickets/service';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function requireKey(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  const key = req.headers['x-api-key'];
  if (key !== config.partnerKey) {
    await reply.status(401).send({ error: 'unauthorized' });
  }
}

export function registerPartnerRoutes(app: FastifyInstance): void {
  app.get('/api/partner/events', { preHandler: requireKey }, async (req, reply) => {
    const evs = await events.listPublishedEvents();
    const out = await Promise.all(
      evs.map(async (ev) => ({
        id: ev.id,
        name: ev.name,
        startsAt: ev.startsAt.toISOString(),
        priceCents: ev.priceCents,
        availableSeats: await events.availableSeats(ev.id, ev),
      })),
    );
    return reply.send(out);
  });

  app.post('/api/partner/events/:id/purchases', { preHandler: requireKey }, async (req, reply) => {
    const { id } = req.params as any;
    const body = req.body as any;
    // Ordem de erros: invalid_request → event_not_available → sold_out
    if (
      !body ||
      typeof body.buyerEmail !== 'string' ||
      !isValidEmail(body.buyerEmail) ||
      typeof body.cardNumber !== 'string' ||
      !isCardValid(body.cardNumber)
    ) {
      return reply.status(422).send({ error: 'invalid_request' });
    }
    const result = await tickets.purchase({ eventId: id, buyerEmail: body.buyerEmail, userId: null, cardNumber: body.cardNumber });
    if ('error' in result) {
      if (result.error === 'event_not_found' || result.error === 'event_not_available') {
        return reply.status(404).send({ error: 'event_not_available' });
      }
      if (result.error === 'sold_out') return reply.status(409).send({ error: 'sold_out' });
      return reply.status(422).send({ error: 'invalid_request' });
    }
    tickets.submitTicketPayment(result.ticket.id, body.cardNumber);
    return reply.status(202).send({ ticketId: result.ticket.id, code: result.ticket.code, status: 'pending' });
  });

  app.get('/api/partner/tickets/:id', { preHandler: requireKey }, async (req, reply) => {
    const { id } = req.params as any;
    const t = await prisma.ticket.findUnique({ where: { id } });
    if (!t) return reply.status(404).send({ error: 'ticket_not_found' });
    return reply.send({ ticketId: t.id, code: t.code, eventId: t.eventId, status: t.status, checkedIn: t.checkedIn });
  });
}
