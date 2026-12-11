import { ArchiveClient } from "@/components/archive/ArchiveClient";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageMotion } from "@/components/layout/PageMotion";

export const metadata = {
  title: "Arsip 78 kartu",
  description:
    "Arsip lengkap 78 kartu Rider-Waite-Smith beserta makna tegak, terbalik, dan saran.",
};

export default function ArchivePage() {
  return (
    <PageMotion>
      <div className="page-enter w-full px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div data-reveal>
          <PageHeader
            eyebrow="Arsip"
            title="Semua kartu, tanpa buru-buru."
            description="Ketuk kartu buat baca makna tegak dan terbalik. Pakai filter kalau mau lihat Major Arcana, salah satu suit, atau kartu favoritmu."
            meta={["78 kartu", "22 Major · 56 Minor", "Public domain"]}
          />
        </div>

        <div className="mt-8">
          <ArchiveClient />
        </div>
      </div>
    </PageMotion>
  );
}
