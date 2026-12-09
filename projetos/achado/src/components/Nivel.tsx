import type { Nivel } from "@/data/tipos";
import { NIVEIS } from "@/lib/raridade";
import { Azulejo } from "./Azulejo";

const CORES: Record<Nivel, string> = {
  1: "bg-papel text-tinta ring-1 ring-linha",
  2: "bg-azul-claro text-azul",
  3: "bg-azul text-papel",
  4: "bg-tinta text-papel",
  5: "bg-ocre text-tinta",
};

export function EtiquetaNivel({ nivel, pequeno = false }: { nivel: Nivel; pequeno?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${CORES[nivel]} ${pequeno ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"}`}>
      <Azulejo nivel={nivel} tamanho={pequeno ? 12 : 14} />
      {NIVEIS[nivel].nome}
    </span>
  );
}
