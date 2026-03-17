import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { isRateLimited } from '@/lib/rate-limit';
import { sendVerificationCode } from '@/lib/mail';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid email' }, { status: 400 });

  if (isRateLimited(session.user.id)) {
    return NextResponse.json({ error: 'Too many attempts, wait a bit.' }, { status: 429 });
  }

  const code = `${Math.floor(100000 + Math.random() * 900000)}`;
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.emailVerification.create({
    data: { userId: session.user.id, codeHash, expiresAt }
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { email: parsed.data.email }
  });

  await sendVerificationCode(parsed.data.email, code);

  return NextResponse.json({ message: 'Verification code sent.' });
}
