import type { FastifyInstance } from 'fastify';
import { escapeHtml, page, navFor, statusLabel } from '../../lib/html';
import { requireLogin, requireOrganizer } from '../accounts/auth';
import { isCardValid } from '../gateway/gateway';
import * as tickets from './service';

export function registerTicketsRoutes(app: FastifyInstance): void {
  // Compra pela vitrine (R06)
  app.post('/events/:id/purchase', { preHandler: requireLogin() }, async (req, reply) => {
    const user = (req as any).user;
    const { id } = req.params as any;
    const body = req.body as any;
    const cardNumber = String(body?.cardNumber ?? '');
    if (!isCardValid(cardNumber)) {
      return reply
        .type('text/html')
        .send(page('Compra', '<p class="error">Número de cartão inválido (16 dígitos).</p>', navFor(user)));
    }
    const result = await tickets.purchase({ eventId: id, buyerEmail: user.email, userId: user.id, cardNumber });
    if ('error' in result) {
      const msg = result.error === 'sold_out' ? 'Ingressos esgotados.' : 'Evento indisponível para compra.';
      return reply
        .type('text/html')
        .send(page('Compra', `<p class="error">${msg}</p><p><a href="/">Voltar à vitrine</a></p>`, navFor(user)));
    }
    tickets.submitTicketPayment(result.ticket.id, cardNumber);
    return reply.redirect('/my-tickets');
  });

  // Meus ingressos (R09)
  app.get('/my-tickets', { preHandler: requireLogin() }, async (req, reply) => {
    const user = (req as any).user;
    const ts = await tickets.myTickets(user.id);
    const rows = ts
      .map((t) => `<li><strong>${escapeHtml(t.event.name)}</strong> — ${statusLabel(t.status)} — código <code>${escapeHtml(t.code)}</code></li>`)
      .join('');
    return reply
      .type('text/html')
      .send(page('Meus ingressos', `<h2>Meus ingressos</h2><ul>${rows || '<li class="muted">Nenhum ingresso.</li>'}</ul>`, navFor(user)));
  });

  // Cancelar evento (R11)
  app.post('/organizer/events/:id/cancel', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    const { id } = req.params as any;
    await tickets.cancelEvent(user.id, id);
    return reply.redirect(`/organizer/events/${id}`);
  });
}
