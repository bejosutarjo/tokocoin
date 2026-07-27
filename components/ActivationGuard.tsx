"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function ActivationGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (pathname === "/setup") {
      setChecked(true);
      return;
    }
    fetch("/api/setup")
      .then((r) => r.json())
      .then((d) => {
        if (!d.activated) {
          router.replace("/setup");
        } else {
          setChecked(true);
        }
      })
      .catch(() => setChecked(true));
  }, [pathname, router]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/40 text-sm">
        Memuat...
      </div>
    );
  }

  return <>{children}</>;
}
