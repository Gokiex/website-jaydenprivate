import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { DashboardSidebar } from '@/components/dashboard-sidebar';

export default async function AdminPage({ searchParams }: { searchParams: { status?: string } }) {
  const session = await auth();
  if (!session?.user) redirect('/');

  const adminOverride = await prisma.adminUser.findUnique({ where: { discordId: session.user.discordId } });
  const isAdmin = session.user.isAdmin || Boolean(adminOverride);
  if (!isAdmin) redirect('/dashboard');

  const status = searchParams.status as 'PENDING' | 'PROVISIONING' | 'ACTIVE' | 'REJECTED' | undefined;
  const applications = await prisma.application.findMany({
    where: status ? { status } : undefined,
    include: { user: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-6 py-10 md:flex-row">
      <DashboardSidebar isAdmin />
      <section className="flex-1 space-y-4">
        <div className="card flex items-center justify-between p-4">
          <h1 className="text-2xl font-semibold">Admin dashboard</h1>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs">Admin Mode: ON</span>
        </div>
        <form action="/api/admin/applications" method="get" className="card flex gap-3 p-4">
          <select name="status" defaultValue={status ?? ''} className="rounded-lg border border-white/10 bg-black/20 p-2">
            <option value="">All</option><option value="PENDING">Pending</option><option value="PROVISIONING">Provisioning</option><option value="ACTIVE">Active</option><option value="REJECTED">Rejected</option>
          </select>
          <button className="rounded-lg bg-white/10 px-3">Filter</button>
        </form>

        <form action="/api/admin/applications" method="post" className="card p-4">
          <h2 className="font-semibold">Add Admin</h2>
          <div className="mt-3 flex gap-2">
            <input name="discordId" placeholder="Discord ID" className="flex-1 rounded-lg border border-white/10 bg-black/20 p-2" />
            <button className="rounded-lg bg-indigo-500 px-3 py-2">Add</button>
          </div>
        </form>

        {applications.map((app) => (
          <article key={app.id} className="card p-4">
            <h3 className="font-semibold">{app.serverName} — {app.user.username}</h3>
            <p className="text-sm text-slate-300">{app.serverType} {app.version} | Requested {app.ramRequested}GB</p>
            <form className="mt-3 flex flex-wrap gap-2" action="/api/admin/applications" method="post">
              <input type="hidden" name="applicationId" value={app.id} />
              <input type="number" name="ramApproved" defaultValue={app.ramRequested} min="1" max="12" className="w-20 rounded-lg border border-white/10 bg-black/20 p-2" />
              <button name="decision" value="approve" className="rounded-lg bg-emerald-500 px-3 py-2">Approve</button>
              <button name="decision" value="reject" className="rounded-lg bg-rose-500 px-3 py-2">Reject</button>
            </form>
          </article>
        ))}
      </section>
    </main>
  );
}
