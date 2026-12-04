"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type LenisRef, ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "framer-motion";
import { type ReactElement, type ReactNode, useEffect, useRef } from "react";

let scrollTriggerRegistered = false;
if (typeof window !== "undefined" && !scrollTriggerRegistered) {
  gsap.registerPlugin(ScrollTrigger);
  scrollTriggerRegistered = true;
}

function ScrollTriggerSync(): null {
  useLenis(ScrollTrigger.update);
  return null;
}

interface LenisProviderProps {
  children: ReactNode;
}

export function LenisProvider({ children }: LenisProviderProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    function update(time: number): void {
      lenisRef.current?.lenis?.raf(time * 1000);
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{ autoRaf: false, duration: 1.0, smoothWheel: true }}
      ref={lenisRef}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}
