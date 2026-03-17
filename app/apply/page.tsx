import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { DashboardSidebar } from '@/components/dashboard-sidebar';

export default async function ApplyPage() {
  const session = await auth();
  if (!session?.user) redirect('/');
  if (!session.user.emailVerified) redirect('/register/email');

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-6 py-10 md:flex-row">
      <DashboardSidebar isAdmin={session.user.isAdmin} />
      <section className="card flex-1 p-6">
        <h1 className="text-2xl font-semibold">Create application</h1>
        <form className="mt-5 grid gap-4" action="/api/applications" method="post">
          <input name="serverName" required placeholder="Server name" className="rounded-xl border border-white/10 bg-black/20 p-3" />
          <select name="serverType" className="rounded-xl border border-white/10 bg-black/20 p-3">
            <option>VANILLA</option><option>PAPER</option><option>FABRIC</option><option>FORGE</option><option>PROXY</option><option>OTHER</option>
          </select>
          <input name="version" required placeholder="Version" className="rounded-xl border border-white/10 bg-black/20 p-3" />
          <label className="text-sm">RAM (1-12 GB)
            <input type="range" name="ramRequested" min="1" max="12" defaultValue="4" className="mt-2 w-full accent-indigo-500 transition-all" />
          </label>
          <input name="maxPlayers" type="number" min="1" defaultValue="20" className="rounded-xl border border-white/10 bg-black/20 p-3" />
          <textarea name="notes" placeholder="Additional notes" className="rounded-xl border border-white/10 bg-black/20 p-3" />
          <button className="rounded-xl bg-indigo-500 px-4 py-3 font-semibold">Submit application</button>
        </form>
      </section>
    </main>
  );
}
