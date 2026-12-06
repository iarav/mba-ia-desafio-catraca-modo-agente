import { describe, it, expect, beforeAll } from 'vitest';
import { prisma } from '../src/db';
import { purchase } from '../src/features/tickets/service';
import { hashPassword } from '../src/lib/auth';

// Prova de R07: a reserva atômica de vaga garante que compras simultâneas nunca
// ultrapassem a lotação. Rode a rajada várias vezes, em eventos novos.
describe('R07 — reserva atômica de vaga', () => {
  let organizerId: string;

  beforeAll(async () => {
    await prisma.ticket.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    const org = await prisma.user.create({
      data: { name: 'Org Teste', email: 'org@test.com', passwordHash: hashPassword('x'), role: 'organizer' },
    });
    organizerId = org.id;
  });

  async function makeEvent(capacity: number): Promise<string> {
    const ev = await prisma.event.create({
      data: {
        name: `Evento ${Math.random().toString(36).slice(2)}`,
        startsAt: new Date(Date.now() + 86_400_000),
        location: 'Local',
        capacity,
        priceCents: 1000,
        organizerId,
        status: 'published',
      },
    });
    return ev.id;
  }

  it('30 compras simultâneas sobre lotação 5 → exatamente 5 sucedem e 25 esgotam', async () => {
    const eventId = await makeEvent(5);
    const results = await Promise.all(
      Array.from({ length: 30 }, (_, i) =>
        purchase({ eventId, buyerEmail: `carga${i}@test.com`, cardNumber: '4000000000000001' }),
      ),
    );
    const success = results.filter((r) => 'ticket' in r).length;
    const soldOut = results.filter((r) => 'error' in r && r.error === 'sold_out').length;
    expect(success).toBe(5);
    expect(soldOut).toBe(25);

    const occupied = await prisma.ticket.count({ where: { eventId, status: { in: ['pending', 'confirmed'] } } });
    expect(occupied).toBe(5);
  });

  it('repetindo a rajada em outro evento o resultado se mantém', async () => {
    const eventId = await makeEvent(5);
    const results = await Promise.all(
      Array.from({ length: 30 }, (_, i) =>
        purchase({ eventId, buyerEmail: `carga2-${i}@test.com`, cardNumber: '4000000000000001' }),
      ),
    );
    const success = results.filter((r) => 'ticket' in r).length;
    expect(success).toBe(5);
  });
});
