import { HomeClient } from "@/components/HomeClient";
import { getAllSurat } from "@/lib/equran";
import type { SuratSummary } from "@/lib/types";

export default async function HomePage() {
  let suratList: SuratSummary[] = [];
  let fetchError: string | null = null;

  try {
    suratList = await getAllSurat();
  } catch (err) {
    fetchError =
      err instanceof Error
        ? err.message
        : "Tidak dapat terhubung ke layanan EQuran.id saat ini.";
  }

  return <HomeClient suratList={suratList} fetchError={fetchError} />;
}
