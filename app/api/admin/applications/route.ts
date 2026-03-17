import { auth } from '@/auth';
import { createAmpInstance } from '@/lib/amp';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) return null;

  const extra = await prisma.adminUser.findUnique({ where: { discordId: session.user.discordId } });
  if (!session.user.isAdmin && !extra) return null;
  return session;
}

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  return NextResponse.redirect(new URL(status ? `/admin?status=${status}` : '/admin', req.url));
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = Object.fromEntries((await req.formData()).entries());

  if (form.discordId) {
    await prisma.adminUser.upsert({
      where: { discordId: String(form.discordId) },
      update: {},
      create: { discordId: String(form.discordId) }
    });
    return NextResponse.redirect(new URL('/admin?added=1', req.url));
  }

  const applicationId = String(form.applicationId);
  const decision = String(form.decision);
  const ramApproved = Number(form.ramApproved || 0);

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { user: true }
  });

  if (!application) return NextResponse.json({ error: 'Missing application' }, { status: 404 });

  if (decision === 'reject') {
    await prisma.application.update({
      where: { id: application.id },
      data: { status: 'REJECTED', ramApproved: null }
    });
    return NextResponse.redirect(new URL('/admin?rejected=1', req.url));
  }

  await prisma.application.update({
    where: { id: application.id },
    data: { status: 'PROVISIONING', ramApproved }
  });

  const amp = await createAmpInstance({
    discordUsername: application.user.username,
    serverType: application.serverType,
    ramGb: ramApproved,
    version: application.version
  });

  await prisma.instance.create({
    data: {
      applicationId: application.id,
      ampInstanceId: amp.ampInstanceId,
      port: amp.port,
      ram: ramApproved,
      status: 'RUNNING'
    }
  });

  await prisma.application.update({ where: { id: application.id }, data: { status: 'ACTIVE' } });

  return NextResponse.redirect(new URL('/admin?approved=1', req.url));
}
