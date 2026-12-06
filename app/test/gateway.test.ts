import { describe, it, expect } from 'vitest';
import { cardOutcome, cardDelayMs, isCardValid } from '../src/features/gateway/gateway';

describe('gateway simulado (F3)', () => {
  it('aprova 0001/0003 e recusa os demais finais', () => {
    expect(cardOutcome('4000000000000001')).toBe('approved');
    expect(cardOutcome('4000000000000002')).toBe('declined');
    expect(cardOutcome('4000000000000003')).toBe('approved');
    expect(cardOutcome('4000000000000004')).toBe('declined');
    expect(cardOutcome('4000000000009999')).toBe('declined');
  });

  it('valida cartões de 16 dígitos', () => {
    expect(isCardValid('4000000000000001')).toBe(true);
    expect(isCardValid('123')).toBe(false);
    expect(isCardValid('40000000000000012')).toBe(false);
    expect(isCardValid('40000000000000x1')).toBe(false);
  });

  it('respeita as faixas de atraso do brief', () => {
    expect(cardDelayMs('4000000000000001', true)).toBeLessThan(100);
    expect(cardDelayMs('4000000000000003', false)).toBeGreaterThanOrEqual(30000);
    expect(cardDelayMs('4000000000000003', false)).toBeLessThan(40000);
    expect(cardDelayMs('4000000000000001', false)).toBeGreaterThanOrEqual(2000);
    expect(cardDelayMs('4000000000000001', false)).toBeLessThan(5000);
  });
});
