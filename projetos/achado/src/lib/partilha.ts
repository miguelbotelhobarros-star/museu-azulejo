// Partilha de resultados: texto com grelha de raridades + ligação que, ao ser aberta
// por um amigo, acrescenta o resultado à classificação de amigos dele.
import type { ResultadoDiario, ResultadoRonda } from "./tipos-jogo";
import { NIVEIS } from "./raridade";
import { DIVE } from "./diario";

export function grelha(rondas: ResultadoRonda[], porRonda: number = DIVE.respostas): string {
  return rondas
    .map((r) => {
      const quadrados = r.respostas.map((x) => NIVEIS[x.nivel].emoji);
      while (quadrados.length < porRonda) quadrados.push("⬛");
      return quadrados.join("");
    })
    .join("\n");
}

function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function deB64url(s: string): string {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export interface CodigoAmigo {
  n: string; // nome
  d: string; // data
  p: number; // pontos
  g: string; // grelha compacta (dígitos 0–5 por resposta, «-» entre rondas)
}

export function codificarAmigo(nome: string, r: ResultadoDiario): string {
  const g = r.rondas
    .map((x) => {
      const s = x.respostas.map((y) => String(y.nivel)).join("");
      return s.padEnd(DIVE.respostas, "0");
    })
    .join("-");
  return b64url(JSON.stringify({ n: nome || "Anónimo", d: r.data, p: r.pontos, g } satisfies CodigoAmigo));
}

export function descodificarAmigo(codigo: string): CodigoAmigo | null {
  try {
    const o = JSON.parse(deB64url(codigo)) as CodigoAmigo;
    if (typeof o.n !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(o.d) || typeof o.p !== "number" || typeof o.g !== "string") return null;
    if (o.p < 0 || o.p > 5000 || !/^[0-5-]{1,60}$/.test(o.g)) return null;
    return { n: o.n.slice(0, 24), d: o.d, p: Math.round(o.p), g: o.g };
  } catch {
    return null;
  }
}

export function grelhaDeCodigo(g: string): string {
  const emoji = ["⬛", NIVEIS[1].emoji, NIVEIS[2].emoji, NIVEIS[3].emoji, NIVEIS[4].emoji, NIVEIS[5].emoji];
  return g
    .split("-")
    .map((linha) => [...linha].map((c) => emoji[Number(c)] ?? "⬛").join(""))
    .join("\n");
}

export function urlBase(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? "");
}

export function textoPartilhaDiario(r: ResultadoDiario, nome: string): string {
  const link = `${urlBase()}/daily/?amigo=${codificarAmigo(nome, r)}`;
  return `Achado · Daily Dive n.º ${r.numero}\n${r.pontos} pontos\n\n${grelha(r.rondas)}\n\nConsegues fazer melhor?\n${link}`;
}

export async function partilhar(texto: string): Promise<"partilhado" | "copiado" | "falhou"> {
  try {
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      await navigator.share({ text: texto });
      return "partilhado";
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return "falhou";
  }
  try {
    await navigator.clipboard.writeText(texto);
    return "copiado";
  } catch {
    return "falhou";
  }
}
