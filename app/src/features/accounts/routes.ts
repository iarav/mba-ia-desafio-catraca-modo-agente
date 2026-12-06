import type { FastifyInstance } from 'fastify';
import { prisma } from '../../db';
import { hashPassword, verifyPassword } from '../../lib/auth';
import { page, navFor } from '../../lib/html';
import { getCurrentUser } from './auth';

export function registerAccountsRoutes(app: FastifyInstance): void {
  app.get('/signup', async (req, reply) => {
    const user = await getCurrentUser(req);
    return reply.type('text/html').send(
      page(
        'Criar conta',
        `<h2>Criar conta de participante</h2>
        <form method="post" action="/signup">
          <label>Nome <input name="name" required></label>
          <label>E-mail <input name="email" type="email" required></label>
          <label>Senha <input name="password" type="password" required></label>
          <button type="submit">Criar conta</button>
        </form>`,
        navFor(user),
      ),
    );
  });

  app.post('/signup', async (req, reply) => {
    const body = req.body as { name?: string; email?: string; password?: string };
    if (!body?.name || !body?.email || !body?.password) {
      return reply.type('text/html').send(page('Criar conta', '<p class="error">Preencha todos os campos.</p>'));
    }
    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return reply.type('text/html').send(page('Criar conta', '<p class="error">E-mail já cadastrado.</p>'));
    }
    const user = await prisma.user.create({
      data: { name: body.name, email: body.email, passwordHash: hashPassword(body.password), role: 'participant' },
    });
    (req as any).session.set('userId', user.id);
    return reply.redirect('/my-tickets');
  });

  app.get('/login', async (req, reply) => {
    const user = await getCurrentUser(req);
    return reply.type('text/html').send(
      page(
        'Entrar',
        `<h2>Entrar</h2>
        <form method="post" action="/login">
          <label>E-mail <input name="email" type="email" required></label>
          <label>Senha <input name="password" type="password" required></label>
          <button type="submit">Entrar</button>
        </form>`,
        navFor(user),
      ),
    );
  });

  app.post('/login', async (req, reply) => {
    const body = req.body as { email?: string; password?: string };
    const user = body?.email ? await prisma.user.findUnique({ where: { email: body.email } }) : null;
    if (!user || !verifyPassword(body?.password ?? '', user.passwordHash)) {
      return reply.type('text/html').send(page('Entrar', '<p class="error">Credenciais inválidas.</p>'));
    }
    (req as any).session.set('userId', user.id);
    return reply.redirect(user.role === 'organizer' ? '/organizer' : '/my-tickets');
  });

  app.post('/logout', async (req, reply) => {
    (req as any).session.delete();
    return reply.redirect('/');
  });
}
