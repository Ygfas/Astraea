import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageMotion } from "@/components/layout/PageMotion";
import { ButtonLink, Chip } from "@/components/ui/Button";
import { Astrolabe } from "@/components/visuals/Astrolabe";

export const metadata = {
  title: "Metode dan sumber",
  description:
    "Cara Astraea membaca kartu Rider-Waite-Smith, sumber gambar public domain, dan batas bacaan tarot.",
};

export default function AboutPage() {
  return (
    <PageMotion>
      <div className="page-enter w-full px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div data-reveal>
          <PageHeader
            eyebrow="Metode"
            title="Cara Astraea membaca."
            description="Astraea nggak ngaku bisa nebak masa depan. Ia nyusun makna kartu sesuai tradisi Rider-Waite-Smith, lalu kasih ruang buat kamu nafsirin sendiri."
            meta={["Rider-Waite-Smith", "1909–1910", "Public domain"]}
          />
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
          <aside className="lg:col-span-4" data-reveal>
            <div className="lg:sticky lg:top-24">
              <div className="relative mx-auto flex max-w-[19rem] items-center justify-center lg:mx-0">
                <div data-scrub-rotate className="flex items-center justify-center">
                  <Astrolabe className="h-56 w-56 text-moon opacity-40 sm:h-64 sm:w-64" />
                </div>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="font-display text-5xl text-gold">A</span>
                </div>
              </div>
              <p
                data-scrub-y
                className="mt-8 max-w-xs font-accent text-[1.7rem] leading-[1.15] text-ink"
              >
                Kartu nunjukin arah.{" "}
                <span className="italic text-gold">
                  Kamu yang milih langkah.
                </span>
              </p>
              <p className="mt-4 max-w-xs text-[0.62rem] uppercase leading-5 tracking-[0.16em] text-muted">
                Virgo Aurea · Astraea · MMXXVI
              </p>
            </div>
          </aside>

          <div className="space-y-10 lg:col-span-7 lg:col-start-6">
            <section data-reveal>
              <h2 className="font-display text-2xl text-ink">Deck dan sumber</h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Semua 78 kartu memakai ilustrasi Rider-Waite-Smith terbitan
                1909-1910 karya Pamela Colman Smith, dengan arahan A.E. Waite.
                Gambarnya public domain dan diambil dari Wikimedia Commons lewat
                arsip{" "}
                <a
                  href="https://github.com/mixvlad/TarotCards"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink underline decoration-line underline-offset-4 hover:decoration-gold"
                >
                  TarotCards
                </a>
                . Teks bacaannya ditulis ulang dalam bahasa Indonesia dengan
                acuan{" "}
                <a
                  href="https://www.sacred-texts.com/tarot/pkt/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink underline decoration-line underline-offset-4 hover:decoration-gold"
                >
                  The Pictorial Key to the Tarot
                </a>{" "}
                (1911).
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                <Chip>78 kartu</Chip>
                <Chip>22 Major</Chip>
                <Chip>56 Minor</Chip>
                <Chip>Public domain</Chip>
              </div>
            </section>

            <section data-reveal>
              <h2 className="font-display text-2xl text-ink">Bentangan</h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Tiap posisi kartu kasih sudut pandang beda. Satu kartu buat
                fokus. Tiga kartu buat alur masa lalu, kini, dan arah. Empat
                kartu buat situasi, tantangan, saran, dan hasil. Lima kartu
                nambahin rintangan dan masa depan. Nggak ada kartu yang diulang
                dalam satu bacaan.
              </p>
            </section>

            <section data-reveal>
              <h2 className="font-display text-2xl text-ink">Kartu terbalik</h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Kartu terbalik bukan pertanda buruk. Di Astraea, posisi terbalik
                berarti energi yang ketahan, berlebihan, gerak ke dalam, atau
                belum nemu bentuk. Maknanya tetap spesifik per kartu.
              </p>
            </section>

            <section data-reveal>
              <h2 className="font-display text-2xl text-ink">Benang merah</h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Ringkasan dihitung dari hal yang bener-bener ada: jumlah kartu
                Major, suit Minor yang dominan, rasio kartu terbalik, dan kata
                kunci kartu pertama serta terakhir. Nggak ada kalimat acak atau
                model bahasa yang ngarang isi bacaan.
              </p>
            </section>

            <section data-reveal>
              <h2 className="font-display text-2xl text-ink">Batas</h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Tarot berguna buat refleksi, bukan buat mastiin peristiwa.
                Astraea nggak kasih nasihat medis, hukum, atau keuangan. Buat
                keputusan penting, tetap ngobrol sama profesional yang tepat.
              </p>
            </section>

            <div data-reveal className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/" variant="primary">
                Mulai bacaan
              </ButtonLink>
              <ButtonLink href="/arsip" variant="secondary">
                Lihat arsip kartu
              </ButtonLink>
            </div>

            <p data-reveal className="text-xs leading-6 text-muted">
              Kredit: Pamela Colman Smith dan A.E. Waite. Gambar dari{" "}
              <Link
                href="/arsip"
                className="underline decoration-line underline-offset-4 hover:decoration-gold"
              >
                arsip Astraea
              </Link>
              . Astraea dibangun dengan Next.js, GSAP, dan Lenis.
            </p>
          </div>
        </div>
      </div>
    </PageMotion>
  );
}
