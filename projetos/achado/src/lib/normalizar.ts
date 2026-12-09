// Normalização das respostas: ignora maiúsculas, acentos, pontuação, hífenes
// e espaços repetidos. A grafia correta é preservada à parte, para apresentação.

const ARTIGOS = /^(o|a|os|as|um|uma|the|le|la|les|el|il|lo)\s+/;

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // acentos
    .toLowerCase()
    .replace(/ç/g, "c")
    .replace(/[’'`´"«»“”]/g, "") // apóstrofos e aspas
    .replace(/[^a-z0-9]+/g, " ") // hífenes, pontos, barras… viram espaço
    .trim()
    .replace(/\s+/g, " ");
}

/** Chave usada para comparar: normalizada e sem artigo inicial. */
export function chave(texto: string, ignorar: string[] = []): string {
  let k = normalizar(texto).replace(ARTIGOS, "");
  for (const p of ignorar) {
    if (k.startsWith(p + " ") && k.length > p.length + 1) {
      k = k.slice(p.length + 1);
      break;
    }
  }
  // «d.» / «dom» / «dona» antes de nomes de reis e rainhas
  k = k.replace(/^(d|dom|dona)\s+/, "");
  return k;
}

/** Variantes de singular/plural simples, para tolerar «garfos» vs «garfo». */
export function variantesNumero(k: string): string[] {
  const v = new Set<string>();
  if (k.endsWith("oes")) v.add(k.slice(0, -3) + "ao");
  if (k.endsWith("aes")) v.add(k.slice(0, -3) + "ao");
  if (k.endsWith("ais")) v.add(k.slice(0, -2) + "l");
  if (k.endsWith("eis")) v.add(k.slice(0, -3) + "el");
  if (k.endsWith("res") || k.endsWith("zes") || k.endsWith("ses")) v.add(k.slice(0, -2));
  if (k.endsWith("ns")) v.add(k.slice(0, -2) + "m");
  if (k.endsWith("s")) v.add(k.slice(0, -1));
  else v.add(k + "s");
  if (k.endsWith("ao")) v.add(k.slice(0, -2) + "oes");
  if (k.endsWith("l")) v.add(k.slice(0, -1) + "is");
  if (k.endsWith("m")) v.add(k.slice(0, -1) + "ns");
  if (k.endsWith("r") || k.endsWith("z")) v.add(k + "es");
  v.delete(k);
  return [...v];
}

/** Distância de Damerau-Levenshtein (com limite, para ser rápida). */
export function distancia(a: string, b: string, limite = 2): number {
  if (Math.abs(a.length - b.length) > limite) return limite + 1;
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) d[i] = [i];
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let minLinha = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + custo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
      minLinha = Math.min(minLinha, d[i][j]);
    }
    if (minLinha > limite) return limite + 1;
  }
  return d[a.length][b.length];
}
