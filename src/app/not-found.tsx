import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div
        className="rounded-2xl border p-8"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <p
          className="text-sm font-bold uppercase tracking-wider"
          style={{ color: "var(--text-accent)" }}
        >
          Halaman 404
        </p>
        <h1
          className="mt-2 text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
          Maaf, halaman atau nomor surat yang Anda buka tidak tersedia.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
