import Fastify from 'fastify';
import { Buffer } from 'node:buffer';
import cookie from '@fastify/cookie';
import secureSession from '@fastify/secure-session';
import formbody from '@fastify/formbody';
import { config } from './config';
import { registerFeatures } from './features';
import { seed } from './seed';

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cookie);
  await app.register(secureSession, {
    key: Buffer.from(config.sessionKey, 'hex'),
    cookie: { path: '/', httpOnly: true, maxAge: 86400 },
  });
  await app.register(formbody);

  app.get('/health', async () => ({ status: 'ok' }));

  registerFeatures(app);

  return app;
}

async function start() {
  await seed();
  const app = await buildApp();
  try {
    await app.listen({ port: config.port, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}
