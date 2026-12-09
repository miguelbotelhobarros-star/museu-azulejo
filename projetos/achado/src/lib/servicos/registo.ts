// Registo anónimo e agregado das respostas (preparação da Fase 2).
//
// Fase 1: sem servidor configurado, as respostas ficam numa fila local e não saem
// do dispositivo. Fase 2: com NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
// definidos, cada PARTIDA CONCLUÍDA é enviada de uma vez para a função
// `registar_partida` (ver supabase/schema.sql), que valida as respostas do lado do
// servidor, conta no máximo uma vez por jogador/categoria/dia e atualiza os agregados.
import type { ResultadoRonda } from "../tipos-jogo";

export interface EnvioPartida {
  jogador: string; // id anónimo do dispositivo
  modo: "diario" | "livre";
  data: string;
  versaoRaridade: string;
  rondas: { categoria: string; respostas: string[]; invalidas: string[] }[];
}

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const CHAVE = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const servidorAtivo = Boolean(URL && CHAVE);

export function prepararEnvio(jogador: string, modo: EnvioPartida["modo"], data: string, versao: string, rondas: ResultadoRonda[]): EnvioPartida {
  return {
    jogador,
    modo,
    data,
    versaoRaridade: versao,
    rondas: rondas.map((r) => ({ categoria: r.categoriaId, respostas: r.respostas.map((x) => x.chave), invalidas: r.invalidas.slice(0, 20) })),
  };
}

export async function registarPartida(envio: EnvioPartida): Promise<void> {
  if (!servidorAtivo) {
    // Fase 1: guarda localmente (útil para depuração e para enviar mais tarde).
    try {
      const k = "achado:fila-envio";
      const fila = JSON.parse(localStorage.getItem(k) ?? "[]") as EnvioPartida[];
      localStorage.setItem(k, JSON.stringify([...fila, envio].slice(-50)));
    } catch {}
    return;
  }
  try {
    await fetch(`${URL}/rest/v1/rpc/registar_partida`, {
      method: "POST",
      headers: { apikey: CHAVE!, Authorization: `Bearer ${CHAVE}`, "Content-Type": "application/json" },
      body: JSON.stringify({ envio }),
    });
  } catch {
    /* sem rede: o jogo não depende disto */
  }
}
