"use client";
import { useEffect, useState } from "react";

/** Número que sobe até ao valor final (animação discreta). */
export function Contador({ valor, duracao = 900 }: { valor: number; duracao?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzir) return setV(valor);
    const t0 = performance.now();
    let raf = 0;
    const passo = (t: number) => {
      const k = Math.min(1, (t - t0) / duracao);
      setV(Math.round(valor * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [valor, duracao]);
  return <>{v}</>;
}
