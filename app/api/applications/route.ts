import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const schema = z.object({
  serverName: z.string().min(2).max(48),
  serverType: z.enum(['VANILLA', 'PAPER', 'FABRIC', 'FORGE', 'PROXY', 'OTHER']),
  version: z.string().min(1).max(32),
  ramRequested: z.coerce.number().int().min(1).max(12),
  maxPlayers: z.coerce.number().int().min(1).max(500),
  notes: z.string().max(2000).optional()
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || !session.user.emailVerified) {
    return NextResponse.redirect(new URL('/register/email', req.url));
  }

  const form = Object.fromEntries((await req.formData()).entries());
  const parsed = schema.safeParse(form);
  if (!parsed.success) {
    return NextResponse.redirect(new URL('/apply?error=invalid-input', req.url));
  }

  const activeApp = await prisma.application.findFirst({
    where: {
      userId: session.user.id,
      status: { in: ['PENDING', 'PROVISIONING', 'ACTIVE'] }
    }
  });

  if (activeApp) {
    return NextResponse.redirect(new URL('/apply?error=active-application-exists', req.url));
  }

  await prisma.application.create({
    data: {
      userId: session.user.id,
      ...parsed.data,
      notes: parsed.data.notes || null,
      status: 'PENDING'
    }
  });

  return NextResponse.redirect(new URL('/dashboard', req.url));
}
