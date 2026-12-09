import { describe, expect, it } from "vitest";
import { FONTES, construirCategoria, type Conflito } from "@/lib/catalogo";

describe("base de dados de categorias", () => {
  it("ids únicos", () => {
    const ids = FONTES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("sem respostas repetidas ou variantes em conflito dentro da mesma categoria", () => {
    const conflitos: Conflito[] = [];
    FONTES.forEach((f) => construirCategoria(f, conflitos));
    if (conflitos.length) console.log(conflitos.map((c) => `${c.categoria}: «${c.segunda}» repete «${c.primeira}» (${c.chave})`).join("\n"));
    expect(conflitos).toEqual([]);
  });
  it("cada categoria tem respostas suficientes", () => {
    for (const f of FONTES) {
      const n = construirCategoria(f).respostas.length;
      expect(n, f.id).toBeGreaterThanOrEqual(25);
    }
  });
});
