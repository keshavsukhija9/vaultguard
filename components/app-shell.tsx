import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { AppUser } from "@/lib/mock/user";

const nav = [
  { href: "/dashboard", label: "Vaults", icon: "layers" },
  { href: "/dashboard#activity", label: "Activity", icon: "schedule" },
];

export function AppShell({
  user,
  children,
  title,
  subtitle,
  signOutAction = "/auth/signout",
}: {
  user: AppUser;
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  /** POST target for sign out (Supabase session or mock logout). */
  signOutAction?: string;
}) {
  const email = user.email ?? "Account";

  return (
    <div className="min-h-screen bg-surface-dim text-on-background">
      <header className="fixed top-0 z-50 flex h-14 w-full items-center justify-between border-b border-outline-variant/15 bg-[#0e0e0e]/60 px-6 backdrop-blur-xl">
        <div className="flex items-center gap-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-lg font-semibold tracking-tighter text-on-surface"
          >
            <span className="h-6 w-6 rounded-sm bg-gradient-to-br from-primary to-primary-dim" />
            VaultGuard
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-b border-transparent pb-4 text-sm tracking-tight text-on-surface-variant transition-colors hover:text-on-surface data-[active]:border-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden max-w-[200px] truncate text-xs text-on-surface-variant sm:inline">
            {email}
          </span>
          <form action={signOutAction} method="post">
            <Button type="submit" variant="secondary" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <aside className="fixed left-0 top-14 z-40 hidden h-[calc(100vh-3.5rem)] w-64 flex-col gap-y-1 border-r border-outline-variant/15 bg-surface-container-low p-4 font-medium md:flex">
        <div className="mb-4 flex items-center gap-3 px-3 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded border border-outline-variant/15 bg-surface-container-highest">
            <span className="material-symbols-outlined text-[18px] text-primary">
              shield_lock
            </span>
          </div>
          <div>
            <div className="text-sm font-bold text-on-surface">Workspace</div>
            <div className="text-[11px] text-on-surface-variant">
              Time-locked secrets
            </div>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-md bg-surface-container px-3 py-2 text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">layers</span>
            Vaults
          </Link>
          <Link
            href="/landing"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-on-surface-variant transition-colors hover:bg-surface-container/50 hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            Landing
          </Link>
        </nav>
      </aside>

      <main className="min-h-screen pt-14 md:ml-64">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <header className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="mb-1 text-3xl font-semibold tracking-tight text-on-surface">
                {title}
              </h1>
              {subtitle ? (
                <p className="text-sm text-on-surface-variant">{subtitle}</p>
              ) : null}
            </div>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
