import type { FastifyInstance } from 'fastify';
import { prisma } from '../../db';
import { escapeHtml, money, page, navFor, statusLabel, datetimeLocal } from '../../lib/html';
import { getCurrentUser, requireOrganizer } from '../accounts/auth';
import * as events from './service';
import { renderManagementSections } from './management';

function eventFormHtml(values?: Record<string, string>): string {
  const v = values ?? {};
  return `<form method="post" action="/organizer/events">
    <label>Nome <input name="name" value="${escapeHtml(v.name ?? '')}" required></label>
    <label>Data e hora de início <input name="startsAt" type="datetime-local" value="${escapeHtml(v.startsAt ?? '')}" required></label>
    <label>Local <input name="location" value="${escapeHtml(v.location ?? '')}" required></label>
    <label>Lotação <input name="capacity" type="number" min="1" value="${escapeHtml(v.capacity ?? '')}" required></label>
    <label>Preço (R$) <input name="price" type="number" step="0.01" min="0.01" value="${escapeHtml(v.price ?? '')}" required></label>
    <button type="submit">Criar evento</button>
  </form>`;
}

export function registerEventsRoutes(app: FastifyInstance): void {
  // Vitrine (R02/R07)
  app.get('/', async (req, reply) => {
    const user = await getCurrentUser(req);
    const evs = await events.listPublishedEvents();
    const cards: string[] = [];
    for (const ev of evs) {
      const avail = await events.availableSeats(ev.id, ev);
      let action: string;
      if (avail <= 0) {
        action = '<span class="muted">Ingressos esgotados</span>';
      } else if (!user) {
        action = '<a href="/login">Entrar para comprar</a>';
      } else {
        action = `<form method="post" action="/events/${ev.id}/purchase">
          <input name="cardNumber" placeholder="Cartão (16 dígitos)" pattern="\\d{16}" title="16 dígitos" required>
          <button type="submit">Comprar</button></form>`;
      }
      cards.push(`<div class="card">
        <strong>${escapeHtml(ev.name)}</strong> <span class="muted">— ${escapeHtml(ev.location)}</span><br>
        ${new Date(ev.startsAt).toLocaleString('pt-BR')} · R$ ${money(ev.priceCents).replace('.', ',')}<br>
        ${action}</div>`);
    }
    return reply
      .type('text/html')
      .send(page('Vitrine', `<h2>Eventos</h2>${cards.join('') || '<p class="muted">Nenhum evento publicado.</p>'}`, navFor(user)));
  });

  // Área do organizador — lista de eventos próprios (R13)
  app.get('/organizer', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    const evs = await prisma.event.findMany({ where: { organizerId: user.id }, orderBy: { startsAt: 'asc' } });
    const rows = evs
      .map((ev) => `<li><a href="/organizer/events/${ev.id}">${escapeHtml(ev.name)}</a> <span class="muted">(${statusLabel(ev.status)})</span></li>`)
      .join('');
    return reply
      .type('text/html')
      .send(
        page(
          'Área do organizador',
          `<h2>Meus eventos</h2><ul>${rows || '<li class="muted">Nenhum evento.</li>'}</ul><p><a href="/organizer/events/new">Criar evento</a></p>`,
          navFor(user),
        ),
      );
  });

  app.get('/organizer/events/new', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    return reply.type('text/html').send(page('Criar evento', `<h2>Criar evento</h2>${eventFormHtml()}`, navFor(user)));
  });

  app.post('/organizer/events', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    const body = req.body as any;
    const input = {
      name: body?.name,
      startsAt: body?.startsAt,
      location: body?.location,
      capacity: body?.capacity !== undefined ? parseInt(body.capacity, 10) : undefined,
      priceCents: body?.price !== undefined ? Math.round(parseFloat(body.price) * 100) : undefined,
    };
    const result = await events.createEvent(user.id, input);
    if ('errors' in result && result.errors) {
      return reply
        .type('text/html')
        .send(page('Criar evento', `<p class="error">${result.errors.map(escapeHtml).join('<br>')}</p>${eventFormHtml(body)}`, navFor(user)));
    }
    return reply.redirect(`/organizer/events/${(result as any).event.id}`);
  });

  // Página de gestão (R04): edita, publica, cancela + seções de F6/F7
  app.get('/organizer/events/:id', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    const { id } = req.params as any;
    const ev = await prisma.event.findFirst({ where: { id, organizerId: user.id } });
    if (!ev) {
      return reply.status(404).type('text/html').send(page('Evento', '<p class="error">Evento não encontrado.</p>', navFor(user)));
    }
    const checkinMessage = typeof (req.query as any).checkinMessage === 'string' ? (req.query as any).checkinMessage : undefined;

    let body = `<h2>${escapeHtml(ev.name)}</h2>
      <p>${new Date(ev.startsAt).toLocaleString('pt-BR')} · ${escapeHtml(ev.location)} · R$ ${money(ev.priceCents).replace('.', ',')} · Status: <strong>${statusLabel(ev.status)}</strong></p>`;

    if (ev.status !== 'cancelled') {
      body += `<h3>Editar</h3>
        <form method="post" action="/organizer/events/${ev.id}/edit">
          <label>Nome <input name="name" value="${escapeHtml(ev.name)}" required></label>
          <label>Data e hora de início <input name="startsAt" type="datetime-local" value="${datetimeLocal(ev.startsAt)}" required></label>
          <label>Local <input name="location" value="${escapeHtml(ev.location)}" required></label>
          <label>Lotação <input name="capacity" type="number" min="1" value="${ev.capacity}" required></label>
          <label>Preço (R$) <input name="price" type="number" step="0.01" min="0.01" value="${money(ev.priceCents)}" required></label>
          <button type="submit">Salvar</button>
        </form>`;
    }
    if (ev.status === 'draft') {
      body += `<form method="post" action="/organizer/events/${ev.id}/publish"><button type="submit">Publicar</button></form>`;
    }
    if (ev.status === 'published') {
      body += `<form method="post" action="/organizer/events/${ev.id}/cancel"><button type="submit">Cancelar evento</button></form>`;
    }

    body += await renderManagementSections({ eventId: ev.id, checkinMessage });

    return reply.type('text/html').send(page(`Evento: ${ev.name}`, body, navFor(user)));
  });

  app.post('/organizer/events/:id/edit', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    const { id } = req.params as any;
    const body = req.body as any;
    const input = {
      name: body?.name,
      startsAt: body?.startsAt,
      location: body?.location,
      capacity: body?.capacity !== undefined ? parseInt(body.capacity, 10) : undefined,
      priceCents: body?.price !== undefined ? Math.round(parseFloat(body.price) * 100) : undefined,
    };
    const result = await events.updateEvent(user.id, id, input);
    if ('errors' in result && result.errors) {
      return reply
        .type('text/html')
        .send(
          page('Editar evento', `<p class="error">${(result.errors as string[]).map(escapeHtml).join('<br>')}</p><p><a href="/organizer/events/${id}">Voltar</a></p>`, navFor(user)),
        );
    }
    return reply.redirect(`/organizer/events/${id}`);
  });

  app.post('/organizer/events/:id/publish', { preHandler: requireOrganizer() }, async (req, reply) => {
    const user = (req as any).user;
    const { id } = req.params as any;
    await events.publishEvent(user.id, id);
    return reply.redirect(`/organizer/events/${id}`);
  });
}
