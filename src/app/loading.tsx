export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div
        className="rounded-2xl border p-8 text-center"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <p
          className="text-sm font-semibold"
          style={{ color: "var(--text-secondary)" }}
        >
          Memuat halaman RAYQIA...
        </p>
      </div>
    </div>
  );
}
