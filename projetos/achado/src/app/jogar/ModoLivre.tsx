"use client";
import { useEffect, useMemo, useState } from "react";
import { categorias as todasCategorias, categoria as obterCategoria } from "@/lib/catalogo";
import { DIFICULDADES, TEMAS, type Categoria, type Dificuldade, type Tema } from "@/data/tipos";
import { baralhar, hash, mulberry32 } from "@/lib/aleatorio";
import { ESTIMATIVAS_V1 } from "@/lib/raridade";
import { guardarPartida, perfil } from "@/lib/armazenamento";
import type { JogadorPartida, ResultadoRonda } from "@/lib/tipos-jogo";
import { partilhar, urlBase } from "@/lib/partilha";
import { prepararEnvio, registarPartida } from "@/lib/servicos/registo";
import { hojeLisboa } from "@/lib/datas";
import { Ronda } from "@/components/Ronda";
import { ResumoRonda } from "@/components/ResumoRonda";
import { NaipeTema, Pintas } from "@/components/CartaCategoria";
import { Contador } from "@/components/Contador";
import { Azulejo } from "@/components/Azulejo";

interface Config {
  temas: Tema[];
  dificuldades: Dificuldade[];
  rondas: number;
  segundos: number | null;
  respostas: number | null;
  escolhidas: string[]; // vazio = aleatórias
}

const PADRAO: Config = { temas: Object.keys(TEMAS) as Tema[], dificuldades: [1, 2, 3], rondas: 5, segundos: 60, respostas: 5, escolhidas: [] };

type Fase = "config" | "vez" | "jogar" | "ronda" | "fim";

function Opcoes<T extends string | number | null>({ rotulo, valores, valor, onMudar, formatar }: { rotulo: string; valores: T[]; valor: T; onMudar: (v: T) => void; formatar: (v: T) => string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{rotulo}</legend>
      <div className="flex flex-wrap gap-2">
        {valores.map((v) => (
          <button
            key={String(v)}
            type="button"
            onClick={() => onMudar(v)}
            aria-pressed={valor === v}
            className={`foco rounded-full px-4 py-2 text-sm transition ${valor === v ? "bg-tinta text-papel" : "bg-papel ring-1 ring-linha hover:ring-azul"}`}
          >
            {formatar(v)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function codificarDesafio(c: Config, cats: string[]): string {
  return btoa(JSON.stringify({ r: c.rondas, s: c.segundos, n: c.respostas, c: cats }))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
function lerDesafio(s: string): { config: Partial<Config>; cats: string[] } | null {
  try {
    const o = JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/")));
    const cats = (o.c as string[]).filter((id) => obterCategoria(id)).slice(0, 12);
    if (!cats.length) return null;
    return { config: { rondas: cats.length, segundos: o.s ?? null, respostas: o.n ?? null }, cats };
  } catch {
    return null;
  }
}

export function ModoLivre() {
  const [config, setConfig] = useState<Config>(PADRAO);
  const [nomes, setNomes] = useState<string[]>([""]);
  const [fase, setFase] = useState<Fase>("config");
  const [cats, setCats] = useState<Categoria[]>([]);
  const [ronda, setRonda] = useState(0);
  const [vez, setVez] = useState(0);
  const [jogadores, setJogadores] = useState<JogadorPartida[]>([]);
  const [desafioRecebido, setDesafioRecebido] = useState<string[] | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [verLista, setVerLista] = useState(false);

  useEffect(() => {
    setNomes([perfil().nome || ""]);
    const d = new URLSearchParams(window.location.search).get("desafio");
    if (d) {
      const lido = lerDesafio(d);
      if (lido) {
        setConfig((c) => ({ ...c, ...lido.config, escolhidas: lido.cats }));
        setDesafioRecebido(lido.cats);
      }
    }
  }, []);

  const disponiveis = useMemo(
    () => todasCategorias().filter((c) => config.temas.includes(c.tema) && config.dificuldades.includes(c.dificuldade)),
    [config.temas, config.dificuldades],
  );

  function sortear(): Categoria[] {
    if (config.escolhidas.length) return config.escolhidas.map((id) => obterCategoria(id)!).filter(Boolean);
    const rnd = mulberry32(hash(String(Date.now()) + Math.random()));
    // equilibra temas: alterna entre temas escolhidos
    const porTema = config.temas.map((t) => baralhar(disponiveis.filter((c) => c.tema === t), rnd)).filter((l) => l.length);
    const out: Categoria[] = [];
    let i = 0;
    const temasBaralhados = baralhar(porTema, rnd);
    while (out.length < config.rondas && temasBaralhados.some((l) => l.length)) {
      const l = temasBaralhados[i % temasBaralhados.length];
      const c = l.shift();
      if (c) out.push(c);
      i++;
    }
    return out;
  }

  function comecar() {
    const escolhidas = sortear();
    if (!escolhidas.length) {
      setAviso("Não há categorias com estes filtros. Escolhe pelo menos um tema e uma dificuldade.");
      return;
    }
    const ns = nomes.map((n, i) => n.trim() || (nomes.length === 1 ? "Tu" : `Jogador ${i + 1}`));
    setCats(escolhidas);
    setJogadores(ns.map((nome) => ({ nome, rondas: [], pontos: 0 })));
    setRonda(0);
    setVez(0);
    setFase(ns.length > 1 ? "vez" : "jogar");
  }

  function fimRonda(r: ResultadoRonda) {
    const js = jogadores.map((j, i) => (i === vez ? { ...j, rondas: [...j.rondas, r], pontos: j.pontos + r.pontos } : j));
    setJogadores(js);
    if (vez < js.length - 1) {
      setVez(vez + 1);
      setFase("vez");
    } else {
      setVez(0);
      setFase("ronda");
    }
  }

  function seguinte() {
    if (ronda + 1 >= cats.length) {
      const partida = { id: String(Date.now()), data: new Date().toISOString(), jogadores, categorias: cats.map((c) => c.id), versaoRaridade: ESTIMATIVAS_V1.versao };
      guardarPartida(partida);
      if (jogadores.length === 1) registarPartida(prepararEnvio(perfil().id, "livre", hojeLisboa(), ESTIMATIVAS_V1.versao, jogadores[0].rondas));
      setFase("fim");
      return;
    }
    setRonda(ronda + 1);
    setFase(jogadores.length > 1 ? "vez" : "jogar");
  }

  async function desafiarAmigos(lista: Categoria[]) {
    const url = `${urlBase()}/jogar/?desafio=${codificarDesafio(config, lista.map((c) => c.id))}`;
    const r = await partilhar(`Desafio no Achado: ${lista.length} categorias, as mesmas para todos. Quem encontra as respostas mais raras?\n${url}`);
    setAviso(r === "copiado" ? "Ligação do desafio copiada." : r === "partilhado" ? "Desafio partilhado!" : `Copia esta ligação: ${url}`);
  }

  // ——— ecrãs ———
  if (fase === "vez")
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-suave">
          Categoria {ronda + 1} de {cats.length}
        </p>
        <p className="mt-4 font-display text-2xl">Passa o telemóvel a</p>
        <p className="mt-1 font-display text-6xl font-semibold text-azul">{jogadores[vez]?.nome}</p>
        <p className="mt-4 text-sm text-suave">Os outros não espreitam! A categoria só aparece quando carregares.</p>
        <button onClick={() => setFase("jogar")} className="foco mt-8 rounded-xl bg-azul px-8 py-3.5 text-lg font-semibold text-papel shadow-[4px_4px_0_#13202a]">
          Estou pronto
        </button>
      </div>
    );

  if (fase === "jogar")
    return (
      <Ronda
        key={`${ronda}-${vez}`}
        categoria={cats[ronda]}
        segundos={config.segundos}
        maxRespostas={config.respostas}
        fonte={ESTIMATIVAS_V1}
        progresso={{ atual: ronda + 1, total: cats.length }}
        pontosAntes={jogadores[vez]?.pontos ?? 0}
        jogador={jogadores.length > 1 ? jogadores[vez]?.nome : undefined}
        onFim={fimRonda}
      />
    );

  if (fase === "ronda") {
    const contagem = new Map<string, number>();
    jogadores.forEach((j) => j.rondas[ronda]?.respostas.forEach((r) => contagem.set(r.chave, (contagem.get(r.chave) ?? 0) + 1)));
    const repetidas = [...contagem.entries()].filter(([, n]) => n > 1).map(([k]) => k);
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-sm text-suave">
          Categoria {ronda + 1} de {cats.length}
        </p>
        <h1 className="font-display text-3xl font-semibold">{cats[ronda].nome}</h1>
        <div className={`mt-5 grid gap-3 ${jogadores.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {jogadores.map((j, i) => (
            <div key={i}>
              {jogadores.length > 1 && (
                <p className="mb-1 flex justify-between text-sm font-semibold">
                  {j.nome} <span className="text-suave">total {j.pontos}</span>
                </p>
              )}
              <ResumoRonda ronda={j.rondas[ronda]} porRonda={config.respostas ?? undefined} mostrarEscaparam={i === jogadores.length - 1} />
            </div>
          ))}
        </div>
        {jogadores.length > 1 && repetidas.length > 0 && <p className="mt-3 text-sm text-suave">Pensaram igual: {repetidas.length} {repetidas.length === 1 ? "resposta repetida" : "respostas repetidas"} entre vocês.</p>}
        <div className="mt-8 text-center">
          <button onClick={seguinte} className="foco rounded-xl bg-azul px-8 py-3.5 text-lg font-semibold text-papel shadow-[4px_4px_0_#13202a]">
            {ronda + 1 >= cats.length ? "Ver resultado final" : "Próxima categoria"}
          </button>
        </div>
      </div>
    );
  }

  if (fase === "fim") {
    const ordenados = [...jogadores].sort((a, b) => b.pontos - a.pontos);
    const todas = jogadores.flatMap((j) => j.rondas.flatMap((r) => r.respostas.map((x) => ({ ...x, jogador: j.nome }))));
    const melhores = todas.sort((a, b) => b.pontos - a.pontos).slice(0, 5);
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <p className="text-sm uppercase tracking-[0.2em] text-azul">Fim da partida</p>
        {ordenados.length === 1 ? (
          <p className="mt-2 font-display text-7xl font-semibold">
            <Contador valor={ordenados[0].pontos} />
            <span className="ml-2 text-2xl font-normal text-suave">pontos</span>
          </p>
        ) : (
          <ol className="mt-4 space-y-2">
            {ordenados.map((j, i) => (
              <li key={j.nome} className={`flex animate-subir items-center gap-4 rounded-2xl p-4 ${i === 0 ? "bg-azul text-papel" : "bg-papel ring-1 ring-linha"}`} style={{ animationDelay: `${i * 120}ms` }}>
                <span className="font-display text-3xl font-semibold">{i + 1}.</span>
                <span className="flex-1 text-lg font-semibold">{j.nome}</span>
                <span className="font-display text-3xl font-semibold tabular-nums">
                  <Contador valor={j.pontos} />
                </span>
              </li>
            ))}
          </ol>
        )}

        {melhores.length > 0 && <section className="mt-8">
          <h2 className="font-display text-2xl font-semibold">Os grandes achados</h2>
          <ul className="mt-3 space-y-2">
            {melhores.map((m) => (
              <li key={m.jogador + m.chave} className="flex items-center gap-3 rounded-xl bg-papel px-3 py-2 ring-1 ring-linha">
                <Azulejo nivel={m.nivel} tamanho={28} />
                <span className="flex-1">
                  <strong>{m.nome}</strong>
                  {jogadores.length > 1 && <span className="text-sm text-suave"> · {m.jogador}</span>}
                </span>
                <span className="font-display text-lg text-azul">+{m.pontos}</span>
              </li>
            ))}
          </ul>
        </section>}

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={() => {
              setConfig((c) => ({ ...c, escolhidas: [] }));
              setDesafioRecebido(null);
              setFase("config");
            }}
            className="foco rounded-xl bg-azul px-6 py-3 font-semibold text-papel"
          >
            Nova partida
          </button>
          <button onClick={() => desafiarAmigos(cats)} className="foco rounded-xl px-6 py-3 font-semibold ring-1 ring-linha hover:bg-papel">
            Desafiar amigos com estas categorias
          </button>
        </div>
        {aviso && <p className="mt-3 break-all text-sm text-azul">{aviso}</p>}

        <section className="mt-10 grid gap-3">
          {jogadores.length === 1 && jogadores[0].rondas.map((r) => <ResumoRonda key={r.categoriaId} ronda={r} porRonda={config.respostas ?? undefined} />)}
        </section>
      </div>
    );
  }

  // ——— configuração ———
  const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <h1 className="font-display text-5xl font-semibold tracking-tight">Modo livre</h1>
      <p className="mt-2 text-suave">Escolhe as categorias, as regras e quem joga. Sozinho ou com amigos no mesmo telemóvel, à vez.</p>

      {desafioRecebido && (
        <div className="mt-6 rounded-2xl bg-azul p-5 text-papel">
          <p className="font-display text-2xl font-semibold">Recebeste um desafio!</p>
          <p className="mt-1 text-sm text-papel/85">
            {desafioRecebido.length} categorias, as mesmas de quem te enviou a ligação. Escreve o teu nome e começa.
          </p>
        </div>
      )}

      <section className="mt-8 space-y-6">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Jogadores</legend>
          <div className="space-y-2">
            {nomes.map((n, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={n}
                  maxLength={20}
                  onChange={(e) => setNomes(nomes.map((x, j) => (j === i ? e.target.value : x)))}
                  placeholder={i === 0 ? "O teu nome" : `Jogador ${i + 1}`}
                  className="foco flex-1 rounded-xl border border-linha bg-papel px-4 py-2.5"
                />
                {nomes.length > 1 && (
                  <button onClick={() => setNomes(nomes.filter((_, j) => j !== i))} className="foco rounded-xl px-3 text-suave ring-1 ring-linha" aria-label={`Remover jogador ${i + 1}`}>
                    ✕
                  </button>
                )}
              </div>
            ))}
            {nomes.length < 6 && (
              <button onClick={() => setNomes([...nomes, ""])} className="foco rounded-xl px-4 py-2 text-sm text-azul ring-1 ring-dashed ring-azul/50">
                + Adicionar jogador (à vez, no mesmo dispositivo)
              </button>
            )}
          </div>
        </fieldset>

        {!desafioRecebido && (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Temas</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TEMAS) as Tema[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setConfig({ ...config, temas: alternar(config.temas, t), escolhidas: [] })}
                    aria-pressed={config.temas.includes(t)}
                    className={`foco inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm ${config.temas.includes(t) ? "bg-azul-claro text-tinta ring-1 ring-azul" : "bg-papel text-suave ring-1 ring-linha"}`}
                  >
                    <NaipeTema tema={t} tamanho={14} /> {TEMAS[t].nome}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Dificuldade</legend>
              <div className="flex flex-wrap gap-2">
                {([1, 2, 3] as Dificuldade[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setConfig({ ...config, dificuldades: alternar(config.dificuldades, d), escolhidas: [] })}
                    aria-pressed={config.dificuldades.includes(d)}
                    className={`foco inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm ${config.dificuldades.includes(d) ? "bg-azul-claro ring-1 ring-azul" : "bg-papel text-suave ring-1 ring-linha"}`}
                  >
                    <Pintas n={d} /> {DIFICULDADES[d]}
                  </button>
                ))}
              </div>
            </fieldset>
            <Opcoes rotulo="Número de categorias" valores={[3, 5, 8, 10]} valor={config.escolhidas.length ? -1 : config.rondas} onMudar={(v) => setConfig({ ...config, rondas: v, escolhidas: [] })} formatar={(v) => String(v)} />
          </>
        )}
        <Opcoes rotulo="Tempo por categoria" valores={[30, 45, 60, 90, null]} valor={config.segundos} onMudar={(v) => setConfig({ ...config, segundos: v })} formatar={(v) => (v ? `${v} s` : "Sem limite")} />
        <Opcoes rotulo="Respostas por categoria" valores={[3, 5, 10, null]} valor={config.respostas} onMudar={(v) => setConfig({ ...config, respostas: v })} formatar={(v) => (v ? String(v) : "Sem limite")} />

        {!desafioRecebido && (
          <div>
            <button onClick={() => setVerLista(!verLista)} className="foco text-sm text-azul underline underline-offset-4">
              {verLista ? "Esconder lista" : "Escolher as categorias uma a uma"}
              {config.escolhidas.length ? ` (${config.escolhidas.length} escolhidas)` : ""}
            </button>
            {verLista && (
              <ul className="mt-3 grid max-h-96 gap-1.5 overflow-y-auto rounded-2xl bg-papel p-3 ring-1 ring-linha sm:grid-cols-2">
                {disponiveis.map((c) => {
                  const sel = config.escolhidas.includes(c.id);
                  return (
                    <li key={c.id}>
                      <label className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${sel ? "bg-azul-claro" : "hover:bg-cal"}`}>
                        <input type="checkbox" checked={sel} onChange={() => setConfig({ ...config, escolhidas: alternar(config.escolhidas, c.id).slice(0, 12) })} className="accent-azul" />
                        <NaipeTema tema={c.tema} tamanho={13} />
                        <span className="flex-1">{c.nome}</span>
                        <Pintas n={c.dificuldade} />
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <button onClick={comecar} className="foco rounded-xl bg-azul px-8 py-3.5 text-lg font-semibold text-papel shadow-[4px_4px_0_#13202a] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none">
          Começar
        </button>
        {!desafioRecebido && (
          <button onClick={() => desafiarAmigos(sortear())} className="foco rounded-xl px-6 py-3.5 font-semibold ring-1 ring-linha hover:bg-papel">
            Criar desafio para amigos
          </button>
        )}
        <span className="text-sm text-suave">{config.escolhidas.length ? `${config.escolhidas.length} categorias escolhidas` : `${disponiveis.length} categorias disponíveis`}</span>
      </div>
      {aviso && <p className="mt-3 break-all text-sm text-azul">{aviso}</p>}
    </div>
  );
}
