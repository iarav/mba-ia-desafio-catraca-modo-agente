export const config = {
  port: Number(process.env.PORT ?? 3000),
  sessionKey:
    process.env.SESSION_KEY ??
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  partnerKey: process.env.PARTNER_KEY ?? 'catraca-partner-key',
  gatewayFast: process.env.GATEWAY_FAST === 'true' || process.env.GATEWAY_FAST === '1',
};
