import { prisma } from '../../db';

// Lista ordenada de R10. A primeira situação verdadeira, na ordem, vence.
export function checkinMessage(
  eventStatus: string,
  ticket: { eventId: string; status: string; checkedIn: boolean } | null,
  eventId: string,
): { message: string; checkedIn?: boolean } {
  if (!ticket || ticket.eventId !== eventId) return { message: 'Ingresso inválido para este evento' };
  if (eventStatus === 'cancelled') return { message: 'Evento cancelado' };
  if (ticket.status !== 'confirmed') return { message: 'Ingresso não confirmado' };
  if (ticket.checkedIn) return { message: 'Ingresso já utilizado' };
  return { message: 'Entrada liberada', checkedIn: true };
}

export async function checkin(eventId: string, code: string): Promise<{ message: string }> {
  const ev = await prisma.event.findUnique({ where: { id: eventId } });
  if (!ev) return { message: 'Ingresso inválido para este evento' };
  const ticket = await prisma.ticket.findUnique({ where: { code } });
  const result = checkinMessage(ev.status, ticket, eventId);
  if (result.checkedIn && ticket) {
    await prisma.ticket.update({ where: { id: ticket.id }, data: { checkedIn: true } });
  }
  return { message: result.message };
}
