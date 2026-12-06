import { PrismaClient } from '@prisma/client';
import { hashPassword } from './lib/auth';

const prisma = new PrismaClient();

const ORGANIZER_A = { name: 'Organizador A', email: 'org.a@catraca.test', password: 'organizer-a-pass' };
const ORGANIZER_B = { name: 'Organizador B', email: 'org.b@catraca.test', password: 'organizer-b-pass' };
const PARTICIPANT = { name: 'Participante', email: 'participante@catraca.test', password: 'participante-pass' };

export async function seed(): Promise<void> {
  for (const o of [ORGANIZER_A, ORGANIZER_B]) {
    await prisma.user.upsert({
      where: { email: o.email },
      update: {},
      create: { name: o.name, email: o.email, passwordHash: hashPassword(o.password), role: 'organizer' },
    });
  }
  await prisma.user.upsert({
    where: { email: PARTICIPANT.email },
    update: {},
    create: {
      name: PARTICIPANT.name,
      email: PARTICIPANT.email,
      passwordHash: hashPassword(PARTICIPANT.password),
      role: 'participant',
    },
  });
}

if (require.main === module) {
  seed()
    .then(async () => {
      console.log('Seed ok.');
      await prisma.$disconnect();
    })
    .catch(async (err) => {
      console.error(err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
