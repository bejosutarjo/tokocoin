"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";

export default function PublicShell({
  children,
  storeName,
  logoUrl,
}: {
  children: React.ReactNode;
  storeName: string;
  logoUrl?: string;
}) {
  const pathname = usePathname();

  const nav = [
    { href: "/", label: "Menu", icon: "🏠" },
    { href: "/status", label: "Status", icon: "🧾" },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <header className="sticky top-0 z-30 glass-strong">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Logo logoUrl={logoUrl} storeName={storeName} size={40} />
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-sm leading-tight truncate">{storeName}</p>
            <p className="text-[11px] text-accent-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-400 inline-block animate-pulse" />
              Toko Online
            </p>
          </div>
          <Link
            href="/login"
            className="text-[11px] text-white/40 hover:text-white/70 transition px-2 py-1"
          >
            Owner
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-4">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 glass-strong">
        <div className="max-w-3xl mx-auto grid grid-cols-2">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-xs transition ${
                  active ? "text-accent-400" : "text-white/50"
                }`}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
