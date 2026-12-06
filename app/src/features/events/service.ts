import { prisma } from '../../db';

export interface EventInput {
  name?: string;
  startsAt?: string;
  location?: string;
  capacity?: number;
  priceCents?: number;
}

export function validateEventInput(input: EventInput): { errors: string[]; startsAt: Date | null } {
  const errors: string[] = [];
  if (!input.name || !input.name.trim()) errors.push('nome é obrigatório');
  const startsAt = input.startsAt ? new Date(input.startsAt) : null;
  if (!startsAt || Number.isNaN(startsAt.getTime())) errors.push('data de início inválida');
  else if (startsAt.getTime() <= Date.now()) errors.push('a data de início precisa estar no futuro');
  if (!input.location || !input.location.trim()) errors.push('local é obrigatório');
  if (!Number.isInteger(input.capacity) || (input.capacity as number) < 1) errors.push('lotação deve ser um inteiro ≥ 1');
  if (typeof input.priceCents !== 'number' || input.priceCents <= 0) errors.push('preço deve ser maior que zero');
  return { errors, startsAt };
}

export function listPublishedEvents() {
  return prisma.event.findMany({ where: { status: 'published' }, orderBy: { startsAt: 'asc' } });
}

export async function occupiedSeats(eventId: string): Promise<number> {
  return prisma.ticket.count({ where: { eventId, status: { in: ['pending', 'confirmed'] } } });
}

export async function availableSeats(eventId: string, event?: { capacity: number; status: string }): Promise<number> {
  const ev = event ?? (await prisma.event.findUnique({ where: { id: eventId } }));
  if (!ev || ev.status === 'cancelled') return 0;
  const occupied = await occupiedSeats(eventId);
  return Math.max(0, ev.capacity - occupied);
}

export function getEvent(id: string) {
  return prisma.event.findUnique({ where: { id }, include: { organizer: true } });
}

export async function createEvent(organizerId: string, input: EventInput) {
  const { errors, startsAt } = validateEventInput(input);
  if (errors.length) return { errors };
  const event = await prisma.event.create({
    data: {
      name: input.name!.trim(),
      startsAt: startsAt!,
      location: input.location!.trim(),
      capacity: input.capacity!,
      priceCents: input.priceCents!,
      organizerId,
      status: 'draft',
    },
  });
  return { event };
}

export async function updateEvent(organizerId: string, eventId: string, input: EventInput) {
  const event = await prisma.event.findFirst({ where: { id: eventId, organizerId } });
  if (!event) return { error: 'not_found' as const };
  if (event.status === 'cancelled') return { error: 'cancelled' as const };
  const { errors, startsAt } = validateEventInput(input);
  if (errors.length) return { errors };
  if (input.capacity! < (await occupiedSeats(eventId))) {
    return { errors: ['a lotação não pode ser menor que as vagas ocupadas'] };
  }
  const updated = await prisma.event.update({
    where: { id: eventId },
    data: {
      name: input.name!.trim(),
      startsAt: startsAt!,
      location: input.location!.trim(),
      capacity: input.capacity!,
      priceCents: input.priceCents!,
    },
  });
  return { event: updated };
}

export async function publishEvent(organizerId: string, eventId: string) {
  const event = await prisma.event.findFirst({ where: { id: eventId, organizerId } });
  if (!event) return { error: 'not_found' as const };
  if (event.status !== 'draft') return { error: 'invalid_status' as const };
  const updated = await prisma.event.update({ where: { id: eventId }, data: { status: 'published' } });
  return { event: updated };
}

export async function markEventCancelled(eventId: string) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return { error: 'not_found' as const };
  if (event.status !== 'published') return { error: 'invalid_status' as const };
  const updated = await prisma.event.update({ where: { id: eventId }, data: { status: 'cancelled' } });
  return { event: updated };
}
