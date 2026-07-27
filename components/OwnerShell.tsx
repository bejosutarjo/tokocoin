"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "./Logo";

const nav = [
  { href: "/owner/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/owner/products", label: "Produk", icon: "🪙" },
  { href: "/owner/transactions", label: "Riwayat", icon: "🧾" },
  { href: "/owner/settings", label: "Pengaturan", icon: "⚙️" },
];

export default function OwnerShell({
  children,
  storeName,
  logoUrl,
}: {
  children: React.ReactNode;
  storeName: string;
  logoUrl?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 glass-strong min-h-screen sticky top-0">
        <div className="p-4 flex items-center gap-3 border-b border-white/5">
          <Logo logoUrl={logoUrl} storeName={storeName} size={36} />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm truncate">{storeName}</p>
            <p className="text-[11px] text-accent-400">Panel Owner</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? "bg-accent-500/15 text-accent-400 font-semibold"
                    : "text-white/60 hover:bg-white/5"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={logout}
          className="m-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition text-left"
        >
          🚪 Keluar
        </button>
      </aside>

      {/* Mobile header */}
      <header className="md:hidden sticky top-0 z-30 glass-strong">
        <div className="px-4 py-3 flex items-center gap-3">
          <Logo logoUrl={logoUrl} storeName={storeName} size={36} />
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-sm truncate">{storeName}</p>
            <p className="text-[11px] text-accent-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-400 inline-block animate-pulse" />
              Owner Online
            </p>
          </div>
          <button onClick={logout} className="text-[11px] text-red-400/80 px-2 py-1">
            Keluar
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-4 pb-24 md:pb-6 max-w-5xl w-full mx-auto">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass-strong">
        <div className="grid grid-cols-4">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] transition ${
                  active ? "text-accent-400" : "text-white/50"
                }`}
              >
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
