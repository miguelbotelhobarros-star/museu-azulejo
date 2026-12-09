// Datas no fuso de Lisboa: o Daily Dive muda à meia-noite de Portugal continental.
export const FUSO = "Europe/Lisbon";

export function hojeLisboa(agora = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
}

export function somarDias(data: string, dias: number): string {
  const d = new Date(data + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function diferencaDias(a: string, b: string): number {
  return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000);
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

export function dataPorExtenso(data: string, comDiaSemana = false): string {
  const d = new Date(data + "T12:00:00Z");
  const base = `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
  return comDiaSemana ? `${DIAS[d.getUTCDay()]}, ${base}` : base;
}

export function dataCurta(data: string): string {
  const d = new Date(data + "T12:00:00Z");
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()].slice(0, 3)}.`;
}

/** Milissegundos até à próxima meia-noite em Lisboa. */
export function msAteMeiaNoite(agora = new Date()): number {
  const partes = new Intl.DateTimeFormat("en-GB", { timeZone: FUSO, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(agora);
  const v = (t: string) => Number(partes.find((p) => p.type === t)?.value ?? 0);
  const passados = (v("hour") * 3600 + v("minute") * 60 + v("second")) * 1000 + agora.getMilliseconds();
  return 86400000 - passados;
}
