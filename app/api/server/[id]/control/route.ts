import { auth } from '@/auth';
import { controlAmpInstance } from '@/lib/amp';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.redirect(new URL('/', req.url));

  const form = await req.formData();
  const action = String(form.get('action'));
  if (!['start', 'stop', 'restart', 'console', 'files', 'backups'].includes(action)) {
    return NextResponse.redirect(new URL('/dashboard?error=action', req.url));
  }

  const instance = await prisma.instance.findUnique({
    where: { id: params.id },
    include: { application: true }
  });

  if (!instance || instance.application.userId !== session.user.id) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  if (action === 'start' || action === 'stop' || action === 'restart') {
    await controlAmpInstance(instance.ampInstanceId, action);
    await prisma.instance.update({
      where: { id: instance.id },
      data: { status: action === 'stop' ? 'STOPPED' : 'RUNNING' }
    });
  }

  return NextResponse.redirect(new URL('/dashboard', req.url));
}
