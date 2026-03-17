import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/)
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });

  const latest = await prisma.emailVerification.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' }
  });

  if (!latest || latest.expiresAt < new Date()) {
    return NextResponse.json({ error: 'Code expired' }, { status: 400 });
  }

  const isMatch = await bcrypt.compare(parsed.data.code, latest.codeHash);
  if (!isMatch) return NextResponse.json({ error: 'Invalid code' }, { status: 400 });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { email: parsed.data.email, emailVerified: true }
  });

  await prisma.emailVerification.deleteMany({ where: { userId: session.user.id } });

  return NextResponse.json({ message: 'Email verified.' });
}
