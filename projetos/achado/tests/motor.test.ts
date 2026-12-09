import { describe, expect, it } from "vitest";
import { categoria } from "@/lib/catalogo";
import { validar } from "@/lib/validar";
import { ESTIMATIVAS_V1, avaliar, partilhaSuavizada, pontosDePartilha, type FonteRaridade } from "@/lib/raridade";
import { desafioDoDia, numeroDoDia } from "@/lib/diario";
import { codificarAmigo, descodificarAmigo } from "@/lib/partilha";

const cidades = categoria("cidades-vilas")!;
const v = (c: typeof cidades, t: string, ja = new Set<string>()) => validar(c, t, ja);

describe("validação", () => {
  it("ignora maiúsculas, acentos, espaços e hífenes", () => {
    expect(v(cidades, "  évora ").tipo).toBe("valida");
    expect(v(cidades, "EVORA").tipo).toBe("valida");
    expect(v(cidades, "montemor o novo").tipo).toBe("valida");
    expect(v(cidades, "Montemor-o-Novo").tipo).toBe("valida");
  });
  it("aceita variantes e sinónimos controlados", () => {
    const r = v(cidades, "Gaia");
    expect(r.tipo === "valida" && r.resposta.nome).toBe("Vila Nova de Gaia");
  });
  it("rejeita respostas relacionadas mas de outra categoria", () => {
    const r = v(cidades, "Douro");
    expect(r.tipo).toBe("invalida");
    expect(r.tipo === "invalida" && r.outraCategoria).toBe("Rios de Portugal");
    expect(v(cidades, "Alentejo").tipo).toBe("invalida");
    expect(v(cidades, "Espanha").tipo).toBe("invalida");
  });
  it("tolera uma gralha em palavras longas, mas não inventa", () => {
    const r = v(cidades, "Guimarâes");
    expect(r.tipo).toBe("valida");
    expect(v(cidades, "Gimaraes").tipo).toBe("valida");
    expect(v(cidades, "Praga").tipo).toBe("invalida");
  });
  it("deteta repetidas, mesmo por sinónimo", () => {
    const ja = new Set(["vila nova de gaia"]);
    expect(v(cidades, "Gaia", ja).tipo).toBe("repetida");
  });
  it("aceita singular e plural", () => {
    const coz = categoria("cozinha")!;
    expect(v(coz, "garfos").tipo).toBe("valida");
    expect(v(coz, "colheres").tipo).toBe("valida");
  });
  it("aceita o nome sem o prefixo «Fábrica»", () => {
    const f = categoria("fabricas-ceramica")!;
    expect(v(f, "Fábrica de Sacavém").tipo).toBe("valida");
    expect(v(f, "sacavem").tipo).toBe("valida");
  });
  it("reis por número ou cognome", () => {
    const reis = categoria("reis")!;
    const a = v(reis, "o lavrador");
    const b = v(reis, "D. Dinis");
    expect(a.tipo === "valida" && b.tipo === "valida" && a.resposta === b.resposta).toBe(true);
  });
});

describe("raridade e pontuação", () => {
  it("respostas raras valem mais do que comuns", () => {
    const lisboa = avaliar(ESTIMATIVAS_V1, "cidades-vilas", "lisboa", 1);
    const barrancos = avaliar(ESTIMATIVAS_V1, "cidades-vilas", "barrancos", 5);
    expect(lisboa.pontos).toBeLessThan(20);
    expect(barrancos.pontos).toBeGreaterThan(80);
    expect(lisboa.estimativa).toBe(true);
  });
  it("pontos entre 10 e 100 e monótonos", () => {
    let antes = 0;
    for (const p of [0.9, 0.5, 0.3, 0.1, 0.05, 0.01, 0.003, 0.0001]) {
      const pts = pontosDePartilha(p);
      expect(pts).toBeGreaterThanOrEqual(10);
      expect(pts).toBeLessThanOrEqual(100);
      expect(pts).toBeGreaterThanOrEqual(antes);
      antes = pts;
    }
  });
  it("poucos jogadores não mudam drasticamente a pontuação (suavização)", () => {
    const p0 = partilhaSuavizada(5);
    const p = partilhaSuavizada(5, { k: 3, n: 5 }); // 60% de 5 jogadores
    expect(pontosDePartilha(p0) - pontosDePartilha(p)).toBeLessThan(15);
  });
  it("com muitos dados, os dados reais dominam", () => {
    const p = partilhaSuavizada(5, { k: 4000, n: 10000 });
    expect(p).toBeGreaterThan(0.35);
  });
  it("a fonte remota altera a avaliação (raridade por categoria)", () => {
    const fonte: FonteRaridade = { versao: "t", estatistica: () => ({ resp: { k: 100, n: 50000 }, jogadoresCategoria: 50000 }) };
    const a = avaliar(fonte, "cidades-vilas", "lisboa", 1);
    expect(a.nivel).toBe(4);
    expect(a.estimativa).toBe(false);
  });
});

describe("Daily Dive", () => {
  it("é determinístico e igual para todos", () => {
    const a = desafioDoDia("2026-12-09").categorias.map((c) => c.id);
    const b = desafioDoDia("2026-12-09").categorias.map((c) => c.id);
    expect(a).toEqual(b);
    expect(new Set(a).size).toBe(5);
    expect(numeroDoDia("2026-12-01")).toBe(1);
  });
  it("tem um tema de cada e não repete categorias em dias seguidos", () => {
    const d1 = desafioDoDia("2026-12-09");
    expect(new Set(d1.categorias.map((c) => c.tema)).size).toBe(5);
    for (let i = 1; i < 60; i++) {
      const dia = `2027-01-${String(((i - 1) % 28) + 1).padStart(2, "0")}`;
      const prox = `2027-01-${String((i % 28) + 1).padStart(2, "0")}`;
      if (i % 28 === 0) continue;
      const a = new Set(desafioDoDia(dia).categorias.map((c) => c.id));
      expect(desafioDoDia(prox).categorias.some((c) => a.has(c.id))).toBe(false);
    }
  });
});

describe("partilha", () => {
  it("código de amigo ida e volta", () => {
    const r = { data: "2026-12-09", numero: 9, pontos: 512, rondas: [{ categoriaId: "x", categoriaNome: "x", respostas: [{ nivel: 3 }, { nivel: 1 }], invalidas: [], pontos: 0, segundosUsados: 0 }], versaoRaridade: "v", concluidoEm: "", noDia: true } as never;
    const c = descodificarAmigo(codificarAmigo("Ana Ção", r));
    expect(c).toEqual({ n: "Ana Ção", d: "2026-12-09", p: 512, g: "310" });
    expect(descodificarAmigo("lixo")).toBeNull();
  });
});
