"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GoddessVeil } from "./GoddessVeil";

export function PageTransitionVeil() {
  const pathname = usePathname();
  const [token, setToken] = useState(0);

  useEffect(() => {
    const handleVeil = () => setToken((value) => value + 1);
    window.addEventListener("astraea:veil", handleVeil);
    return () => window.removeEventListener("astraea:veil", handleVeil);
  }, []);

  return <GoddessVeil trigger={`${pathname}:${token}`} />;
}

export default PageTransitionVeil;