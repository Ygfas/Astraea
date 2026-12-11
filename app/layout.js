import {
  Cormorant_Garamond,
  Instrument_Sans,
  Instrument_Serif,
} from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StarField } from "@/components/ui/StarField";
import { ConstellationCursor } from "@/components/visuals/ConstellationCursor";
import { PageTransitionVeil } from "@/components/visuals/PageTransitionVeil";
import { KioskMode } from "@/components/layout/KioskMode";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fraunces",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const accentFont = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-accent-family",
  display: "swap",
});

const siteUrl = "https://astraea-tarot.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Astraea · Tarot untuk refleksi",
    template: "%s · Astraea",
  },
  description:
    "Tarik kartu tarot Rider-Waite-Smith, baca makna tegak dan terbalik, dan temukan refleksi untuk pertanyaanmu. Tanpa akun, tanpa API.",
  applicationName: "Astraea",
  keywords: [
    "tarot",
    "tarot online",
    "rider waite smith",
    "kartu tarot",
    "bacaan tarot",
    "tarot Indonesia",
  ],
  authors: [{ name: "Astraea" }],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "Astraea",
    title: "Astraea · Tarot untuk refleksi",
    description:
      "Pilih kartu, balik, dan baca maknanya. 78 kartu Rider-Waite-Smith, tegak dan terbalik.",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Astraea, tarot untuk refleksi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Astraea · Tarot untuk refleksi",
    description:
      "Pilih kartu, balik, dan baca maknanya. 78 kartu Rider-Waite-Smith, tegak dan terbalik.",
    images: ["/og.jpg"],
  },
  icons: {
    icon: "/favicon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080b12",
  colorScheme: "dark light",
};

const themeScript = `
(function () {
  try {
    var stored = window.localStorage.getItem("astraea-theme");
    var theme = stored === "parchment" || stored === "night" ? stored : "night";
    document.documentElement.dataset.theme = theme;
  } catch (error) {
    document.documentElement.dataset.theme = "night";
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-theme="night"
      suppressHydrationWarning
      className={`${displayFont.variable} ${instrument.variable} ${accentFont.variable}`}
    >
      <body className="flex min-h-svh flex-col bg-canvas text-ink">
        <Script
          id="astraea-theme"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <a href="#main" className="skip-link">
          Lewati ke konten
        </a>
        <StarField />
        <ConstellationCursor />
        <PageTransitionVeil />
        <KioskMode />
        <Header />
        <main id="main" className="relative z-10 flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
