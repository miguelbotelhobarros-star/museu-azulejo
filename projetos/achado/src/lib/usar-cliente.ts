"use client";
import { useEffect, useState } from "react";

/** Devolve true depois de montar no navegador (evita diferenças com o HTML estático). */
export function useMontado() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** Re-renderiza quando os dados locais mudam. */
export function useDadosLocais<T>(ler: () => T, inicial: T): T {
  const [v, setV] = useState<T>(inicial);
  useEffect(() => {
    const at = () => setV(ler());
    at();
    window.addEventListener("achado:dados", at);
    window.addEventListener("storage", at);
    return () => {
      window.removeEventListener("achado:dados", at);
      window.removeEventListener("storage", at);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}
