import type { FastifyInstance } from 'fastify';
import { prisma } from '../../db';
import { escapeHtml, page, navFor } from '../../lib/html';
import { addManagementSection } from '../events/management';
import { requireOrganizer } from '../accounts/auth';
import { checkin } from './service';

export function registerCheckinRoutes(app: FastifyInstance): void {
  app.post('/organizer/events/:id/checkin', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    const { id } = req.params as any;
    // R13: o organizador só opera os próprios eventos — o check-in não é exceção.
    const ev = await prisma.event.findFirst({ where: { id, organizerId: user.id } });
    if (!ev) {
      return reply
        .status(404)
        .type('text/html')
        .send(page('Evento', '<p class="error">Evento não encontrado.</p>', navFor(user)));
    }
    const body = req.body as any;
    const code = String(body?.code ?? '').trim();
    const { message } = await checkin(id, code);
    return reply.redirect(`/organizer/events/${id}?checkinMessage=${encodeURIComponent(message)}`);
  });

  addManagementSection(async ({ eventId, checkinMessage }) => {
    const ev = await prisma.event.findUnique({ where: { id: eventId } });
    if (!ev) return '';
    const msgHtml = checkinMessage
      ? `<p class="${checkinMessage === 'Entrada liberada' ? 'success' : 'error'}">${escapeHtml(checkinMessage)}</p>`
      : '';
    return `<h3>Check-in</h3>
      <form method="post" action="/organizer/events/${ev.id}/checkin">
        <label>Código do ingresso <input name="code" required></label>
        <button type="submit">Fazer check-in</button>
      </form>${msgHtml}`;
  });
}
