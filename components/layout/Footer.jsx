import Link from "next/link";
import { StarMark } from "@/components/ui/StarMark";
import { Astrolabe } from "@/components/visuals/Astrolabe";

export function Footer() {
  return (
    <footer className="site-footer relative z-10 w-full overflow-hidden pt-12 pb-8">
      <div className="mx-auto flex w-full flex-col px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 pb-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div>
            <p className="font-accent text-[clamp(2rem,4.8vw,4.2rem)] leading-[1.02] tracking-[-0.02em] text-ink">
              Simpan yang perlu,{" "}
              <span className="italic text-gold">lepas sisanya</span>.
            </p>
            <p className="mt-4 max-w-sm text-xs leading-6 text-muted">
              Astraea nyimpen bacaan di perangkat ini. Nggak ada akun, nggak ada
              yang dikirim ke server. Kamu bisa tutup tab kapan aja.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-xs sm:gap-12 lg:justify-items-end">
            <div>
              <p className="text-[0.6rem] uppercase tracking-[0.18em] text-muted">
                Jelajahi
              </p>
              <div className="mt-3 flex flex-col items-start gap-2">
                <Link href="/" className="transition-colors hover:text-gold">
                  Bacaan
                </Link>
                <Link
                  href="/arsip"
                  className="transition-colors hover:text-gold"
                >
                  Arsip
                </Link>
                <Link
                  href="/tentang"
                  className="transition-colors hover:text-gold"
                >
                  Metode
                </Link>
              </div>
            </div>

            <div>
              <p className="text-[0.6rem] uppercase tracking-[0.18em] text-muted">
                Sumber
              </p>
              <div className="mt-3 flex flex-col items-start gap-2">
                <a
                  href="https://github.com/mixvlad/TarotCards"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-gold"
                >
                  Rider-Waite-Smith
                </a>
                <a
                  href="https://www.sacred-texts.com/tarot/pkt/"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-gold"
                >
                  Pictorial Key
                </a>
                <span className="text-muted">Public domain</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex items-end justify-between gap-4 pb-5">
          <div
            aria-hidden="true"
            className="pointer-events-none relative -mb-8 h-40 w-40 shrink-0 text-moon opacity-[0.14] sm:h-56 sm:w-56"
          >
            <Astrolabe className="h-full w-full" />
          </div>
          <span className="mb-2 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.18em] text-muted">
            <StarMark className="h-3 w-3 text-gold" />
            MMXXVI
          </span>
        </div>

        <div className="flex flex-col gap-3 pb-6 text-[0.62rem] leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Kartu Rider-Waite-Smith, 1909-1910, public domain. Buat refleksi,
            bukan pengganti nasihat medis, hukum, atau keuangan.
          </p>
          <p className="shrink-0 uppercase tracking-[0.14em] text-muted">
            Astraea · Virgo Aurea
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;