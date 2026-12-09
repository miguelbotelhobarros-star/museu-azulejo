"use client";
// Ecrã de uma ronda: categoria, campo de resposta, tempo, pontos e raridade.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Categoria } from "@/data/tipos";
import type { RespostaDada, ResultadoRonda } from "@/lib/tipos-jogo";
import { validar } from "@/lib/validar";
import { avaliar, NIVEIS, type FonteRaridade } from "@/lib/raridade";
import { Azulejo } from "./Azulejo";
import { CartaCategoria } from "./CartaCategoria";

interface Props {
  categoria: Categoria;
  segundos: number | null;
  maxRespostas: number | null;
  penalizacao?: number;
  fonte: FonteRaridade;
  progresso?: { atual: number; total: number };
  pontosAntes?: number;
  jogador?: string;
  onFim: (r: ResultadoRonda) => void;
  /** chamado a cada resposta (permite retomar o Daily Dive se a página recarregar) */
  onParcial?: (r: ResultadoRonda) => void;
}

type Aviso = { tipo: "ok" | "erro" | "info"; texto: string; id: number };

function Estilhacos({ cor }: { cor: string }) {
  const pedacos = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 50 + Math.random() * 60;
        return { dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist, r: Math.random() * 360, t: 5 + Math.random() * 6 };
      }),
    [],
  );
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
      {pedacos.map((p, i) => (
        <span
          key={i}
          className="estilhaco absolute rounded-[2px]"
          style={{ width: p.t, height: p.t, background: i % 3 === 0 ? "#fffdf8" : cor, border: "1px solid #137cc0", ["--dx" as string]: `${p.dx}px`, ["--dy" as string]: `${p.dy}px`, ["--r" as string]: `${p.r}deg` }}
        />
      ))}
    </span>
  );
}

export function Ronda({ categoria, segundos, maxRespostas, penalizacao = 0, fonte, progresso, pontosAntes = 0, jogador, onFim, onParcial }: Props) {
  const [texto, setTexto] = useState("");
  const [respostas, setRespostas] = useState<RespostaDada[]>([]);
  const [invalidas, setInvalidas] = useState<string[]>([]);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [abanar, setAbanar] = useState(0);
  const [restante, setRestante] = useState(segundos ?? 0);
  const [terminada, setTerminada] = useState(false);
  const inicio = useRef(Date.now());
  const fim = useRef(segundos ? Date.now() + segundos * 1000 : 0);
  const campo = useRef<HTMLInputElement>(null);
  const fechado = useRef(false);

  const pontos = respostas.reduce((s, r) => s + r.pontos, 0);
  const cheias = maxRespostas !== null && respostas.length >= maxRespostas;

  const terminar = useCallback(() => {
    if (fechado.current) return;
    fechado.current = true;
    setTerminada(true);
  }, []);

  // entregar o resultado depois de uma pequena pausa (para se ver a última peça)
  useEffect(() => {
    if (!terminada) return;
    const t = setTimeout(() => {
      onFim({
        categoriaId: categoria.id,
        categoriaNome: categoria.nome,
        respostas,
        invalidas,
        pontos: respostas.reduce((s, r) => s + r.pontos, 0),
        segundosUsados: Math.round((Date.now() - inicio.current) / 1000),
      });
    }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminada]);

  useEffect(() => {
    if (!segundos) return;
    const id = setInterval(() => {
      const r = Math.max(0, (fim.current - Date.now()) / 1000);
      setRestante(r);
      if (r <= 0) terminar();
    }, 100);
    return () => clearInterval(id);
  }, [segundos, terminar]);

  useEffect(() => {
    if (cheias) terminar();
  }, [cheias, terminar]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    campo.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    onParcial?.({ categoriaId: categoria.id, categoriaNome: categoria.nome, respostas, invalidas, pontos, segundosUsados: Math.round((Date.now() - inicio.current) / 1000) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [respostas, invalidas]);

  function avisar(tipo: Aviso["tipo"], t: string) {
    setAviso({ tipo, texto: t, id: Date.now() });
  }

  function enviar(e?: React.FormEvent) {
    e?.preventDefault();
    if (terminada) return;
    const escrito = texto.trim();
    if (!escrito) return;
    const ja = new Set(respostas.map((r) => r.chave));
    const v = validar(categoria, escrito, ja);
    setTexto("");
    if (v.tipo === "valida") {
      const a = avaliar(fonte, categoria.id, v.resposta.chave, v.resposta.nivelEstimado);
      const nova: RespostaDada = { nome: v.resposta.nome, chave: v.resposta.chave, nivel: a.nivel, pontos: a.pontos, estimativa: a.estimativa, corrigida: v.corrigida, escrito };
      setRespostas((r) => [...r, nova]);
      avisar("ok", `${v.corrigida ? `Querias dizer «${v.resposta.nome}»? Aceite. ` : ""}${NIVEIS[a.nivel].nome} · +${a.pontos}`);
      if (typeof navigator !== "undefined" && "vibrate" in navigator && a.nivel >= 4) navigator.vibrate?.([20, 40, 30]);
    } else if (v.tipo === "repetida") {
      avisar("info", `Já tinhas dado «${v.resposta.nome}».`);
      setAbanar((n) => n + 1);
    } else if (v.tipo === "invalida") {
      setInvalidas((l) => [...l, escrito]);
      const pista = v.outraCategoria ? ` Isso seria de «${v.outraCategoria}».` : "";
      if (segundos && penalizacao) fim.current -= penalizacao * 1000;
      avisar("erro", `«${escrito}» não conta nesta categoria.${pista}${segundos && penalizacao ? ` −${penalizacao} s` : ""}`);
      setAbanar((n) => n + 1);
    }
    campo.current?.focus({ preventScroll: true });
  }

  const fracao = segundos ? restante / segundos : 1;
  const corTempo = restante <= 5 ? "bg-vinho" : restante <= 12 ? "bg-ocre" : "bg-azul";
  const casas = maxRespostas ?? Math.max(5, respostas.length + 1);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-10 pt-4">
      {/* topo: progresso, tempo, pontos (fica visível ao escrever no telemóvel) */}
      <div className="sticky top-[57px] z-20 -mx-4 bg-cal/95 px-4 pb-2 pt-2 backdrop-blur">
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          {progresso && (
            <span className="flex gap-1" aria-label={`Categoria ${progresso.atual} de ${progresso.total}`}>
              {Array.from({ length: progresso.total }, (_, i) => (
                <span key={i} className={`h-2 w-5 rounded-full ${i < progresso.atual - 1 ? "bg-tinta" : i === progresso.atual - 1 ? "bg-azul" : "bg-linha"}`} />
              ))}
            </span>
          )}
          {jogador && <span className="rounded-full bg-tinta px-2.5 py-0.5 text-xs text-papel">{jogador}</span>}
        </div>
        <div className="flex items-baseline gap-3 tabular-nums">
          {segundos ? (
            <span className={`font-display text-2xl font-semibold ${restante <= 5 ? "animate-pulsar text-vinho" : ""}`} aria-live="off">
              {Math.ceil(restante)}
              <span className="text-sm font-normal text-suave"> s</span>
            </span>
          ) : null}
          <span className="rounded-full bg-papel px-3 py-1 ring-1 ring-linha">
            <strong className="font-display text-lg">{pontosAntes + pontos}</strong> <span className="text-suave">pts</span>
          </span>
        </div>
      </div>
      {segundos ? (
        <div className="h-1.5 overflow-hidden rounded-full bg-linha" aria-hidden="true">
          <div className={`h-full rounded-full transition-[width] duration-100 ease-linear ${corTempo}`} style={{ width: `${fracao * 100}%` }} />
        </div>
      ) : null}
      </div>

      <CartaCategoria categoria={categoria} className="mt-2 animate-subir" />

      {/* campo */}
      <form onSubmit={enviar} className="mt-5">
        <label htmlFor="resposta" className="sr-only">
          A tua resposta
        </label>
        <div key={abanar} className={`flex gap-2 ${abanar ? "animate-abanar" : ""}`}>
          <input
            ref={campo}
            id="resposta"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            disabled={terminada}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="sentences"
            spellCheck={false}
            enterKeyHint="send"
            placeholder={terminada ? "Ronda terminada" : "Escreve uma resposta…"}
            className="foco min-w-0 flex-1 rounded-xl border-2 border-tinta/80 bg-papel px-4 py-3.5 text-lg shadow-[3px_3px_0_#13202a] outline-none placeholder:text-suave/70 focus:border-azul focus:shadow-[3px_3px_0_#137cc0] disabled:opacity-60"
          />
          <button type="submit" disabled={terminada || !texto.trim()} className="foco rounded-xl bg-azul px-5 font-semibold text-papel shadow-[3px_3px_0_#13202a] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-40">
            Enviar
          </button>
        </div>
      </form>

      <div className="mt-3 min-h-[1.75rem]" aria-live="polite">
        {aviso && (
          <p key={aviso.id} className={`animate-subir text-sm font-medium ${aviso.tipo === "ok" ? "text-azul" : aviso.tipo === "erro" ? "text-vinho" : "text-suave"}`}>
            {aviso.texto}
          </p>
        )}
      </div>

      {/* peças */}
      <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Array.from({ length: casas }, (_, i) => {
          const r = respostas[i];
          if (!r)
            return (
              <li key={`vazia-${i}`} className="flex h-16 items-center gap-3 rounded-xl border border-dashed border-linha px-3 text-sm text-suave/80">
                <Azulejo nivel={0} tamanho={34} /> {maxRespostas ? `Resposta ${i + 1}` : "…"}
              </li>
            );
          return (
            <li key={r.chave} className="relative flex h-16 animate-virar items-center gap-3 rounded-xl bg-papel px-3 ring-1 ring-linha">
              <span className={`relative ${r.nivel === 5 ? "animate-brilho" : ""}`}>
                <Azulejo nivel={r.nivel} tamanho={40} />
                {r.nivel >= 3 && <Estilhacos cor={r.nivel === 5 ? "#d6981c" : "#137cc0"} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{r.nome}</span>
                <span className="text-xs text-suave">
                  {NIVEIS[r.nivel].nome}
                  {r.estimativa ? " · estimativa" : ""}
                </span>
              </span>
              <span className="font-display text-xl font-semibold tabular-nums text-azul">+{r.pontos}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex justify-center">
        <button onClick={terminar} disabled={terminada} className="foco rounded-full px-4 py-2 text-sm text-suave underline decoration-linha underline-offset-4 hover:text-tinta disabled:opacity-40">
          {maxRespostas && respostas.length < maxRespostas ? "Desistir desta categoria" : "Terminar ronda"}
        </button>
      </div>
    </div>
  );
}
