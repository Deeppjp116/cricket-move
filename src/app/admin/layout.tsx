import Link from "next/link";
import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-zinc-950 text-zinc-100">
      <aside className="w-full md:w-64 bg-zinc-900 border-b md:border-r border-zinc-800 p-6 flex flex-col gap-6">
        <div>
          <h1 className="font-bold text-xl text-indigo-400">Cricket Admin</h1>
        </div>
        <nav className="flex flex-col gap-2">
          <Link href="/admin/dashboard" className="px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors">
            Dashboard
          </Link>
          <Link href="/admin/teams" className="px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors">
            Teams & Players
          </Link>
          <Link href="/admin/schedule" className="px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors">
            Matches & Schedule
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
