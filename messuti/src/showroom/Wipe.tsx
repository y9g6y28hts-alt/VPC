"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getGsap, prefersReducedMotion } from "@/motion/gsap";

/**
 * Transición de color de marca entre vistas (F13, V2 00:52.3 → 00:52.9).
 * La cortina sube, se navega y la cortina se retira cuando la nueva ruta está montada.
 */
const WipeContext = createContext<(href: string) => void>(() => {});
export const useWipeNavigate = () => useContext(WipeContext);

export function WipeProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const pendingPath = useRef<string | null>(null);

  const navigate = useCallback(
    (href: string) => {
      const el = curtain.current;
      if (!el || prefersReducedMotion()) {
        router.push(href);
        return;
      }
      const { gsap } = getGsap();
      pendingPath.current = href.split("?")[0] ?? href;
      router.prefetch(href);
      gsap.killTweensOf(el);
      gsap.set(el, { display: "block", transformOrigin: "50% 100%", scaleY: 0 });
      gsap.to(el, { scaleY: 1, duration: 0.5, ease: "expo.inOut", onComplete: () => router.push(href) });
    },
    [router],
  );

  useEffect(() => {
    const el = curtain.current;
    if (!el || !pendingPath.current) return;
    if (pathname !== pendingPath.current) return;
    pendingPath.current = null;
    const { gsap } = getGsap();
    gsap.set(el, { transformOrigin: "50% 0%" });
    gsap.to(el, { scaleY: 0, duration: 0.65, delay: 0.08, ease: "expo.inOut", onComplete: () => void gsap.set(el, { display: "none" }) });
  }, [pathname]);

  return (
    <WipeContext.Provider value={navigate}>
      {children}
      <div ref={curtain} className="wipe" aria-hidden="true" />
    </WipeContext.Provider>
  );
}
