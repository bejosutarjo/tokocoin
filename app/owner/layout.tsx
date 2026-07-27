"use client";

import { useEffect, useState } from "react";
import OwnerShell from "@/components/OwnerShell";
import { StoreConfig } from "@/lib/types";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<StoreConfig | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setConfig(d.config));
  }, []);

  if (!config) {
    return <div className="min-h-screen flex items-center justify-center text-white/50 text-sm">Memuat panel owner...</div>;
  }

  return (
    <OwnerShell storeName={config.storeName} logoUrl={config.logoUrl}>
      {children}
    </OwnerShell>
  );
}
