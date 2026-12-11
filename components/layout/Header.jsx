"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuArchive } from "react-icons/lu";
import { StarMark } from "@/components/ui/StarMark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";

const links = [
  { href: "/", label: "Bacaan" },
  { href: "/arsip", label: "Arsip" },
  { href: "/tentang", label: "Tentang" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 6);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className="site-header relative z-40 bg-canvas"
    >
      <div className="relative flex h-full w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 py-2"
          aria-label="Astraea, kembali ke bacaan"
        >
          <StarMark className="h-4 w-4 text-gold transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110" />
          <span className="font-display text-[1.12rem] font-medium tracking-[0.26em] text-ink">
            ASTRAEA
          </span>
        </Link>

        <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-7 text-[0.8rem] tracking-[0.02em] sm:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-2 transition-colors duration-200 hover:text-ink",
                  active ? "text-gold" : "text-muted",
                )}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold transition-[opacity,scale] duration-300",
                    active ? "scale-100 opacity-100" : "scale-0 opacity-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/arsip"
            aria-label="Arsip kartu"
            title="Arsip kartu"
            className="glass-icon inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:text-gold sm:hidden"
          >
            <LuArchive className="h-[1.05rem] w-[1.05rem]" />
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export default Header;
