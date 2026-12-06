import { prisma } from '../../db';
import { addManagementSection } from '../events/management';
import { money } from '../../lib/html';

export async function dashboardFor(eventId: string) {
  const ev = await prisma.event.findUnique({ where: { id: eventId } });
  if (!ev) throw new Error('event not found');
  const [confirmed, pending, checkins, refunded] = await Promise.all([
    prisma.ticket.count({ where: { eventId, status: 'confirmed' } }),
    prisma.ticket.count({ where: { eventId, status: 'pending' } }),
    prisma.ticket.count({ where: { eventId, status: 'confirmed', checkedIn: true } }),
    prisma.ticket.count({ where: { eventId, status: 'refunded' } }),
  ]);
  const occupied = confirmed + pending;
  const available = ev.status === 'cancelled' ? 0 : Math.max(0, ev.capacity - occupied);
  const agg = await prisma.ticket.aggregate({ where: { eventId, status: 'confirmed' }, _sum: { priceCents: true } });
  const revenue = agg._sum.priceCents ?? 0;
  return { confirmed, pending, checkins, available, revenue, refunded };
}

export function registerDashboardSection(): void {
  addManagementSection(async ({ eventId }) => {
    const d = await dashboardFor(eventId);
    return `<h3>Painel</h3>
      <p>Confirmados: <strong>${d.confirmed}</strong> · Pendentes: <strong>${d.pending}</strong> · Check-ins: <strong>${d.checkins}</strong> · Vagas disponíveis: <strong>${d.available}</strong> · Receita: <strong>R$ ${money(d.revenue).replace('.', ',')}</strong> · Estornados: <strong>${d.refunded}</strong></p>`;
  });
}
