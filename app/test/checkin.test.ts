import { describe, it, expect } from 'vitest';
import { checkinMessage } from '../src/features/checkin/service';

describe('check-in (F6) — lista ordenada de R10', () => {
  const ev = 'evt_1';

  it('código inexistente ou de outro evento → inválido', () => {
    expect(checkinMessage('published', null, ev).message).toBe('Ingresso inválido para este evento');
    expect(
      checkinMessage('published', { eventId: 'evt_2', status: 'confirmed', checkedIn: false }, ev).message,
    ).toBe('Ingresso inválido para este evento');
  });

  it('evento cancelado → Evento cancelado (antes de checar status)', () => {
    expect(
      checkinMessage('cancelled', { eventId: ev, status: 'refunded', checkedIn: false }, ev).message,
    ).toBe('Evento cancelado');
  });

  it('não confirmado → Ingresso não confirmado', () => {
    expect(checkinMessage('published', { eventId: ev, status: 'pending', checkedIn: false }, ev).message).toBe(
      'Ingresso não confirmado',
    );
    expect(checkinMessage('published', { eventId: ev, status: 'declined', checkedIn: false }, ev).message).toBe(
      'Ingresso não confirmado',
    );
  });

  it('já utilizado → Ingresso já utilizado', () => {
    expect(checkinMessage('published', { eventId: ev, status: 'confirmed', checkedIn: true }, ev).message).toBe(
      'Ingresso já utilizado',
    );
  });

  it('liberado → Entrada liberada e marca checkedIn', () => {
    const r = checkinMessage('published', { eventId: ev, status: 'confirmed', checkedIn: false }, ev);
    expect(r.message).toBe('Entrada liberada');
    expect(r.checkedIn).toBe(true);
  });
});
