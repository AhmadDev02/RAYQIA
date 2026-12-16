import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sumber Data & Atribusi",
  description:
    "Daftar sumber data Al-Quran, tafsir, murottal, doa harian, dan jadwal shalat yang digunakan di RAYQIA.",
};

export default function SumberDataPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <Link
          href="/"
          className="font-semibold underline-offset-4 hover:underline"
          style={{ color: "var(--text-accent)" }}
        >
          Kembali ke Beranda
        </Link>
      </nav>

      <article
        className="space-y-6 rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <header className="border-b pb-4" style={{ borderColor: "var(--border-subtle)" }}>
          <h1
            className="text-2xl font-bold sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Sumber Data & Atribusi
          </h1>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
            Transparansi sumber konten dan pengembang aplikasi RAYQIA.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Pengembang Aplikasi
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Aplikasi web RAYQIA dibangun oleh{" "}
            <a
              href="https://github.com/AhmadDev02"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: "var(--text-accent)" }}
            >
              Ahdev02
            </a>{" "}
            menggunakan Next.js App Router, TypeScript, dan Tailwind CSS.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Referensi API & Konten Islami
          </h2>
          <ul
            className="list-disc space-y-2 pl-5 text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            <li>
              <strong>Teks Al-Quran, Terjemahan & Tafsir:</strong> Bersumber dari{" "}
              <a
                href="https://equran.id/apidev/v2"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
                style={{ color: "var(--text-accent)" }}
              >
                EQuran.id API v2
              </a>{" "}
              (merujuk standar Kementerian Agama Republik Indonesia).
            </li>
            <li>
              <strong>Audio Murottal:</strong> Rekaman 6 Qari pilihan melalui
              layanan CDN audio resmi EQuran.id.
            </li>
            <li>
              <strong>Doa Harian & Pencarian Makna:</strong> Layanan publik{" "}
              <code>/api/doa</code> dan <code>/api/vector</code> dari EQuran.id.
            </li>
            <li>
              <strong>Jadwal Shalat & Imsakiyah:</strong> Endpoint{" "}
              <code>/api/v2/shalat</code> EQuran.id yang merujuk data Bimas
              Islam Kementerian Agama RI.
            </li>
          </ul>
        </section>
      </article>
    </div>
  );
}
