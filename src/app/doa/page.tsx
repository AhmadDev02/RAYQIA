import type { Metadata } from "next";
import { DoaClient } from "@/components/DoaClient";
import { getAllDoa } from "@/lib/equran";
import type { DoaItem } from "@/lib/types";

export const metadata: Metadata = {
  title: "Doa & Dzikir Harian",
  description:
    "Kumpulan bacaan doa harian lengkap dengan teks Arab, transliterasi Latin, terjemahan Indonesia, dan sumbernya.",
};

export default async function DoaPage() {
  let doaList: DoaItem[] = [];
  let fetchError: string | null = null;

  try {
    doaList = await getAllDoa();
  } catch (err) {
    fetchError =
      err instanceof Error
        ? err.message
        : "Gagal mengambil data doa dari EQuran.id.";
  }

  return <DoaClient doaList={doaList} fetchError={fetchError} />;
}
