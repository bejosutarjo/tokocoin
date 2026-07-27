"use client";

export default function Logo({
  logoUrl,
  storeName,
  size = 40,
}: {
  logoUrl?: string;
  storeName: string;
  size?: number;
}) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt={storeName}
        style={{ width: size, height: size }}
        className="rounded-xl object-cover shadow-glow"
      />
    );
  }
  const initials = storeName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-xl flex items-center justify-center font-display font-bold shadow-glow coin-dot text-base-950"
    >
      {initials || "TC"}
    </div>
  );
}
