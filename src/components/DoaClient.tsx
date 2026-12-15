"use client";

import { useMemo, useState } from "react";
import type { DoaItem } from "@/lib/types";
import { CheckIcon, CopyIcon, SearchIcon } from "./Icons";

interface DoaClientProps {
  doaList: DoaItem[];
  fetchError: string | null;
}

export function DoaClient({ doaList, fetchError }: DoaClientProps) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("semua");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const item of doaList) {
      if (item.grup) set.add(item.grup);
    }
    return ["semua", ...Array.from(set)];
  }, [doaList]);

  const filteredDoa = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doaList.filter((item) => {
      if (selectedGroup !== "semua" && item.grup !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      return (
        item.nama.toLowerCase().includes(q) ||
        item.idn.toLowerCase().includes(q) ||
        item.grup.toLowerCase().includes(q) ||
        item.tag.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [doaList, query, selectedGroup]);

  const handleCopy = async (doa: DoaItem) => {
    const content = `${doa.nama}\n\n${doa.ar}\n\n${doa.tr}\n\n"${doa.idn}"`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(doa.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Doa & Dzikir Harian
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            Kumpulan doa sehari-hari lengkap dengan teks Arab, transliterasi
            Latin, arti, dan sumber hadis atau ayat.
          </p>
        </div>

        <div className="w-full sm:max-w-xs">
          <label htmlFor="cari-doa" className="sr-only">
            Cari doa harian
          </label>
          <div className="relative">
            <SearchIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--text-secondary)" }}
            />
            <input
              id="cari-doa"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari doa (mis. tidur, rezeki)..."
              className="min-h-[44px] w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        </div>
      </header>

      {/* Filter Grup Doa */}
      {groups.length > 1 && (
        <div
          role="tablist"
          aria-label="Kategori doa"
          className="mt-5 flex gap-2 overflow-x-auto pb-2"
        >
          {groups.map((grup) => {
            const active = selectedGroup === grup;
            return (
              <button
                key={grup}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedGroup(grup)}
                className="min-h-[40px] shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold sm:text-sm"
                style={{
                  backgroundColor: active
                    ? "var(--brand-primary)"
                    : "var(--bg-surface)",
                  borderColor: active
                    ? "var(--brand-primary)"
                    : "var(--border-subtle)",
                  color: active ? "#FFFFFF" : "var(--text-primary)",
                }}
              >
                {grup === "semua" ? "Semua Kategori" : grup}
              </button>
            );
          })}
        </div>
      )}

      {fetchError && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border p-6 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          <p
            className="text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Daftar doa belum dapat dimuat
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            {fetchError}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!fetchError && filteredDoa.length === 0 && (
        <div
          className="mt-6 rounded-2xl border p-8 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <p
            className="text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Doa tidak ditemukan
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            Coba kata kunci lain atau tampilkan semua kategori doa.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedGroup("semua");
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Tampilkan Semua Doa
          </button>
        </div>
      )}

      {!fetchError && filteredDoa.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredDoa.map((doa) => (
            <article
              key={doa.id}
              className="flex min-w-0 flex-col justify-between rounded-xl border p-5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p
                      className="text-xs font-semibold"
                      style={{ color: "var(--text-accent)" }}
                    >
                      {doa.grup}
                    </p>
                    <h2
                      className="mt-0.5 text-lg font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {doa.nama}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(doa)}
                    aria-label={`Salin ${doa.nama}`}
                    className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold"
                    style={{
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-primary)",
                    }}
                  >
                    {copiedId === doa.id ? (
                      <CheckIcon className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <CopyIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <p
                  className="font-arabic mt-4 text-right text-2xl leading-[2.2] sm:text-[26px]"
                  style={{ color: "var(--text-primary)" }}
                >
                  {doa.ar}
                </p>

                <p
                  className="mt-3 text-sm font-medium leading-relaxed"
                  style={{ color: "var(--text-accent)" }}
                >
                  {doa.tr}
                </p>

                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {doa.idn}
                </p>
              </div>

              {doa.tentang && (
                <details
                  className="mt-4 border-t pt-3 text-xs"
                  style={{
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <summary className="font-semibold hover:underline">
                    Sumber & Keterangan
                  </summary>
                  <p className="mt-1.5 leading-relaxed whitespace-pre-line">
                    {doa.tentang}
                  </p>
                </details>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
