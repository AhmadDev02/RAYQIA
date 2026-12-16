import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HomeClient } from "@/components/HomeClient";
import { getAllSurat } from "@/lib/equran";
import type { SuratSummary } from "@/lib/types";

export default async function HomePage() {
  const cookieStore = await cookies();
  const hasWelcomed = cookieStore.get("rayqia_welcomed")?.value === "1";

  if (!hasWelcomed) {
    redirect("/welcome");
  }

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
