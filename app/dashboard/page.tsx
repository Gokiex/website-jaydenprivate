import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { DashboardSidebar } from '@/components/dashboard-sidebar';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect('/');
  if (!session.user.emailVerified) redirect('/register/email');

  const app = await prisma.application.findFirst({
    where: { userId: session.user.id },
    include: { instance: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-6 py-10 md:flex-row">
      <DashboardSidebar isAdmin={session.user.isAdmin} />
      <section className="card flex-1 p-6">
        <h1 className="text-2xl font-semibold">Your server</h1>
        {!app && <p className="mt-3 text-slate-300">No application yet. Go to Application.</p>}
        {app && (
          <div className="mt-4 space-y-2 text-sm text-slate-200">
            <p>Status: {app.status}</p>
            <p>Type/Version: {app.serverType} / {app.version}</p>
            <p>RAM: {app.ramApproved ?? app.ramRequested} GB</p>
            <p>Created: {app.createdAt.toDateString()}</p>
            {app.instance && <p>IP: {process.env.PUBLIC_SERVER_HOST ?? 'mc.example.com'}:{app.instance.port}</p>}
            {app.instance && (
              <div className="flex flex-wrap gap-3 pt-4">
                {['start', 'stop', 'restart', 'console', 'files', 'backups'].map((action) => (
                  <form key={action} action={`/api/server/${app.instance!.id}/control`} method="post">
                    <input type="hidden" name="action" value={action} />
                    <button className="rounded-lg bg-white/10 px-3 py-2 text-xs uppercase tracking-wide">{action}</button>
                  </form>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
