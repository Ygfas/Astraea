"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function KioskMode() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;

    if (pathname !== "/") {
      delete root.dataset.kiosk;
      return;
    }

    let timer = 0;
    let last = 0;

    const setIdle = () => {
      root.dataset.kiosk = "true";
    };

    const wake = () => {
      if (root.dataset.kiosk === "true") {
        delete root.dataset.kiosk;
      }
      const now = performance.now();
      if (now - last < 700) return;
      last = now;
      window.clearTimeout(timer);
      timer = window.setTimeout(setIdle, 45000);
    };

    const events = [
      "pointermove",
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "scroll",
    ];

    events.forEach((event) => {
      window.addEventListener(event, wake, { passive: true });
    });

    wake();

    return () => {
      window.clearTimeout(timer);
      events.forEach((event) => {
        window.removeEventListener(event, wake);
      });
      delete root.dataset.kiosk;
    };
  }, [pathname]);

  return null;
}

export default KioskMode;
