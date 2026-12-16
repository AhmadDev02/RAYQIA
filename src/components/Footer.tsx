import Link from "next/link";

export function Footer() {
  return (
    <footer
      className="mt-16 border-t pb-24 md:pb-10"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <img
            src="/images/logo.jpg"
            alt="Logo RAYQIA"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg border object-cover"
            style={{ borderColor: "var(--border-subtle)" }}
          />
          <div>
            <p
              className="text-sm font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              RAYQIA Digital Al-Quran
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Dibuat oleh{" "}
              <a
                href="https://github.com/AhmadDev02"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
                style={{ color: "var(--text-primary)" }}
              >
                Ahdev02
              </a>{" "}
              dengan referensi API dari{" "}
              <a
                href="https://equran.id/apidev/v2"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
                style={{ color: "var(--text-accent)" }}
              >
                EQuran.id API v2
              </a>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <nav
            aria-label="Informasi dan kebijakan"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium sm:text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            <Link href="/kebijakan-privasi" className="py-1 hover:underline">
              Kebijakan Privasi
            </Link>
            <Link href="/syarat-ketentuan" className="py-1 hover:underline">
              Syarat & Ketentuan
            </Link>
            <Link href="/sumber-data" className="py-1 hover:underline">
              Sumber Data
            </Link>
          </nav>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            © {new Date().getFullYear()} RAYQIA oleh Ahdev02.
          </p>
        </div>
      </div>
    </footer>
  );
}
