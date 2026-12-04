"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      ScrollTrigger.getAll().forEach((t) => t.kill());
      return;
    }

    // Inisialisasi Lenis dengan parameter taktis halus
    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    // 1. Sinkronisasi posisi ScrollTrigger setiap scroll event Lenis
    lenis.on("scroll", ScrollTrigger.update);

    // 2. Hubungkan Lenis dengan GSAP ticker (time GSAP dalam detik -> ms)
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);

    // 3. Matikan lagSmoothing GSAP agar tidak terjadi jitter saat frame berat
    gsap.ticker.lagSmoothing(0);

    // 4. Handle klik anchor link smooth scroll (#id atau /#id)
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href) return;

      let hash = "";
      if (href.startsWith("#") && href.length > 1) {
        hash = href;
      } else if (
        href.startsWith("/#") &&
        href.length > 2 &&
        window.location.pathname === "/"
      ) {
        hash = href.slice(1);
      }

      if (hash) {
        const targetEl = document.querySelector(hash);
        if (targetEl) {
          e.preventDefault();
          lenis.scrollTo(targetEl as HTMLElement, { offset: -76 });
          window.history.replaceState(null, "", hash);
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);

    // 5. Handle hash URL saat halaman pertama dimuat (misal /#rsvp-section)
    let initialHashTimer: ReturnType<typeof setTimeout> | null = null;
    if (window.location.hash && window.location.hash.length > 1) {
      const initialTarget = document.querySelector(window.location.hash);
      if (initialTarget) {
        initialHashTimer = setTimeout(() => {
          lenis.scrollTo(initialTarget as HTMLElement, { offset: -76 });
        }, 120);
      }
    }

    return () => {
      if (initialHashTimer) clearTimeout(initialHashTimer);
      document.removeEventListener("click", handleAnchorClick);
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return <>{children}</>;
}
