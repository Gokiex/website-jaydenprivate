import Link from 'next/link';

export function DashboardSidebar({ isAdmin }: { isAdmin: boolean }) {
  return (
    <aside className="card h-fit w-full p-4 md:w-64">
      <nav className="space-y-2 text-sm">
        <Link className="block rounded-lg px-3 py-2 hover:bg-white/5" href="/dashboard">Overview</Link>
        <Link className="block rounded-lg px-3 py-2 hover:bg-white/5" href="/apply">Application</Link>
        {isAdmin && <Link className="block rounded-lg px-3 py-2 hover:bg-white/5" href="/admin">Admin</Link>}
      </nav>
    </aside>
  );
}
