import type { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../../db';
import { page } from '../../lib/html';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

function sessionOf(req: FastifyRequest): any {
  return (req as any).session;
}

export async function getCurrentUser(req: FastifyRequest): Promise<SessionUser | null> {
  const userId = sessionOf(req).get('userId') as string | undefined;
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export function requireLogin() {
  return async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const user = await getCurrentUser(req);
    if (!user) {
      await reply.redirect('/login');
      return;
    }
    (req as any).user = user;
  };
}

export function requireOrganizer() {
  return async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const user = await getCurrentUser(req);
    if (!user) {
      await reply.redirect('/login');
      return;
    }
    if (user.role !== 'organizer') {
      await reply
        .status(403)
        .type('text/html')
        .send(page('Acesso negado', '<p class="error">Acesso restrito a organizadores.</p>'));
      return;
    }
    (req as any).user = user;
  };
}
