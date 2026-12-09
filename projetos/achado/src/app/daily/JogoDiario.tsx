"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { desafioDoDia, DIVE, numeroDoDia } from "@/lib/diario";
import { dataPorExtenso, hojeLisboa, msAteMeiaNoite } from "@/lib/datas";
import { ESTIMATIVAS_V1 } from "@/lib/raridade";
import type { ResultadoDiario, ResultadoRonda } from "@/lib/tipos-jogo";
import {
  diarioEmCurso,
  guardarDiario,
  guardarDiarioEmCurso,
  guardarNome,
  perfil,
  resultadoDiario,
  resultadosAmigos,
  resultadosDiarios,
  sequencia,
} from "@/lib/armazenamento";
import { grelha, partilhar, textoPartilhaDiario } from "@/lib/partilha";
import { prepararEnvio, registarPartida } from "@/lib/servicos/registo";
import { Ronda } from "@/components/Ronda";
import { ResumoRonda } from "@/components/ResumoRonda";
import { NaipeTema } from "@/components/CartaCategoria";
import { Contador } from "@/components/Contador";
import { Azulejo } from "@/components/Azulejo";
import { TEMAS } from "@/data/tipos";

type Fase = "carregar" | "intro" | "jogar" | "entre" | "fim";

function lerDia(): string {
  const hoje = hojeLisboa();
  const p = new URLSearchParams(window.location.search).get("dia");
  if (p && /^\d{4}-\d{2}-\d{2}$/.test(p) && p <= hoje && numeroDoDia(p) >= 1) return p;
  return hoje;
}

function Relogio() {
  const [ms, setMs] = useState(() => msAteMeiaNoite());
  useEffect(() => {
    const id = setInterval(() => setMs(msAteMeiaNoite()), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return (
    <span className="font-display tabular-nums">
      {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </span>
  );
}

export function JogoDiario() {
  const [data, setData] = useState<string | null>(null);
  const [fase, setFase] = useState<Fase>("carregar");
  const [ronda, setRonda] = useState(0);
  const [rondas, setRondas] = useState<ResultadoRonda[]>([]);
  const [resultado, setResultado] = useState<ResultadoDiario | null>(null);
  const [nome, setNome] = useState("");
  const parcial = useRef<ResultadoRonda | null>(null);

  const desafio = useMemo(() => (data ? desafioDoDia(data) : null), [data]);
  const hoje = typeof window !== "undefined" ? hojeLisboa() : "";
  const noDia = data === hoje;

  useEffect(() => {
    const d = lerDia();
    setData(d);
    setNome(perfil().nome);
    const r = resultadoDiario(d);
    if (r) {
      setResultado(r);
      setFase("fim");
      return;
    }
    const emCurso = diarioEmCurso(d);
    if (emCurso) {
      // retoma: a categoria interrompida fecha com as respostas já dadas
      const feitas = emCurso.parcial ? [...emCurso.rondas, emCurso.parcial] : emCurso.rondas;
      setRondas(feitas);
      setRonda(feitas.length);
      setFase(feitas.length >= DIVE.categorias ? "jogar" : "entre");
      if (feitas.length >= DIVE.categorias) concluir(d, feitas);
      return;
    }
    setFase("intro");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function concluir(d: string, feitas: ResultadoRonda[]) {
    const r: ResultadoDiario = {
      data: d,
      numero: numeroDoDia(d),
      pontos: feitas.reduce((s, x) => s + x.pontos, 0),
      rondas: feitas,
      versaoRaridade: ESTIMATIVAS_V1.versao,
      concluidoEm: new Date().toISOString(),
      noDia: d === hojeLisboa(),
    };
    guardarDiario(r);
    guardarDiarioEmCurso(d, null);
    registarPartida(prepararEnvio(perfil().id, "diario", d, r.versaoRaridade, feitas));
    setResultado(resultadoDiario(d) ?? r);
    setFase("fim");
  }

  function comecar() {
    if (!data) return;
    if (nome.trim()) guardarNome(nome);
    guardarDiarioEmCurso(data, { ronda: 0, rondas: [] });
    setFase("jogar");
  }

  function fimRonda(r: ResultadoRonda) {
    if (!data) return;
    const feitas = [...rondas, r];
    parcial.current = null;
    setRondas(feitas);
    guardarDiarioEmCurso(data, { ronda: feitas.length, rondas: feitas });
    if (feitas.length >= DIVE.categorias) concluir(data, feitas);
    else setFase("entre");
  }

  function guardarParcial(r: ResultadoRonda) {
    if (!data) return;
    parcial.current = r;
    guardarDiarioEmCurso(data, { ronda: rondas.length, rondas, parcial: r });
  }

  if (!data || !desafio || fase === "carregar") return <div className="min-h-[60vh]" />;

  if (fase === "intro")
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-azul">{noDia ? "Desafio de hoje" : "Arquivo · não conta para a sequência"}</p>
        <h1 className="mt-1 font-display text-5xl font-semibold tracking-tight sm:text-6xl">
          Daily Dive <span className="text-azul">n.º {desafio.numero}</span>
        </h1>
        <p className="mt-2 text-suave first-letter:uppercase">{dataPorExtenso(data, true)}</p>

        <div className="mt-8 grid grid-cols-5 gap-2 sm:gap-3">
          {desafio.categorias.map((c, i) => (
            <div key={c.id} className="flex aspect-[5/7] animate-subir flex-col items-center justify-center gap-2 rounded-xl border border-linha bg-papel shadow-sm" style={{ animationDelay: `${i * 80}ms` }}>
              <NaipeTema tema={c.tema} tamanho={26} />
              <span className="px-1 text-center text-[10px] uppercase leading-tight tracking-wider text-suave sm:text-xs">{TEMAS[c.tema].nome}</span>
            </div>
          ))}
        </div>

        <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
          <li className="rounded-xl bg-papel p-4 ring-1 ring-linha">
            <strong className="block font-display text-2xl">{DIVE.categorias} categorias</strong>uma de cada tema, da mais fácil para a mais difícil
          </li>
          <li className="rounded-xl bg-papel p-4 ring-1 ring-linha">
            <strong className="block font-display text-2xl">{DIVE.respostas} respostas</strong>por categoria — escolhe bem: as raras valem mais
          </li>
          <li className="rounded-xl bg-papel p-4 ring-1 ring-linha">
            <strong className="block font-display text-2xl">{DIVE.segundos} segundos</strong>por categoria; cada resposta que não conta tira {DIVE.penalizacao} s
          </li>
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-sm">
            <span className="mb-1 block text-suave">O teu nome (para a classificação de amigos)</span>
            <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={24} placeholder="Ex.: Inês" className="foco w-full rounded-xl border border-linha bg-papel px-4 py-3" />
          </label>
          <button onClick={comecar} className="foco rounded-xl bg-azul px-8 py-3.5 text-lg font-semibold text-papel shadow-[4px_4px_0_#13202a] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none">
            Mergulhar
          </button>
        </div>
        <p className="mt-4 text-xs text-suave">
          Só podes jogar uma vez. Se saíres a meio, a categoria em curso fecha com as respostas que já deste.
        </p>
      </div>
    );

  if (fase === "jogar" && ronda < DIVE.categorias)
    return (
      <Ronda
        key={ronda}
        categoria={desafio.categorias[ronda]}
        segundos={DIVE.segundos}
        maxRespostas={DIVE.respostas}
        penalizacao={DIVE.penalizacao}
        fonte={ESTIMATIVAS_V1}
        progresso={{ atual: ronda + 1, total: DIVE.categorias }}
        pontosAntes={rondas.reduce((s, r) => s + r.pontos, 0)}
        onFim={fimRonda}
        onParcial={guardarParcial}
      />
    );

  if (fase === "entre") {
    const ultima = rondas[rondas.length - 1];
    const prox = desafio.categorias[rondas.length];
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-sm text-suave">
          Categoria {rondas.length} de {DIVE.categorias} · total <strong className="text-tinta">{rondas.reduce((s, r) => s + r.pontos, 0)} pts</strong>
        </p>
        <div className="mt-3 animate-subir">{ultima && <ResumoRonda ronda={ultima} porRonda={DIVE.respostas} />}</div>
        {prox && (
          <div className="mt-8 text-center">
            <p className="mb-3 flex items-center justify-center gap-2 text-sm text-suave">
              A seguir: <NaipeTema tema={prox.tema} tamanho={16} /> {TEMAS[prox.tema].nome}
            </p>
            <button
              onClick={() => {
                setRonda(rondas.length);
                setFase("jogar");
              }}
              className="foco rounded-xl bg-azul px-8 py-3.5 text-lg font-semibold text-papel shadow-[4px_4px_0_#13202a] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Próxima categoria
            </button>
          </div>
        )}
      </div>
    );
  }

  if (fase === "fim" && resultado) return <FimDiario resultado={resultado} />;
  return <div className="min-h-[60vh]" />;
}

function FimDiario({ resultado }: { resultado: ResultadoDiario }) {
  const [estado, setEstado] = useState<string | null>(null);
  const [nome, setNome] = useState(perfil().nome);
  const seq = sequencia();
  const historico = Object.values(resultadosDiarios()).sort((a, b) => a.data.localeCompare(b.data));
  const ultimos = historico.slice(-10);
  const maximo = Math.max(...ultimos.map((r) => r.pontos), 1);
  const media = historico.length ? Math.round(historico.reduce((s, r) => s + r.pontos, 0) / historico.length) : 0;
  const amigos = resultadosAmigos().filter((a) => a.data === resultado.data);
  const tabela = [{ nome: nome || "Tu", pontos: resultado.pontos, grelha: grelha(resultado.rondas), eu: true }, ...amigos.map((a) => ({ nome: a.nome, pontos: a.pontos, grelha: a.grelha, eu: false }))].sort((a, b) => b.pontos - a.pontos);
  const melhor = resultado.rondas.flatMap((r) => r.respostas).sort((a, b) => b.pontos - a.pontos)[0];
  const ehHoje = resultado.data === hojeLisboa();

  async function onPartilhar() {
    if (nome.trim()) guardarNome(nome);
    const r = await partilhar(textoPartilhaDiario(resultado, nome.trim()));
    setEstado(r === "copiado" ? "Resultado copiado. Cola-o numa conversa com amigos." : r === "partilhado" ? "Partilhado!" : "Não foi possível partilhar. Tenta copiar à mão.");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-azul">
        Daily Dive n.º {resultado.numero} · {dataPorExtenso(resultado.data)}
        {!resultado.noDia ? " · arquivo" : ""}
      </p>
      <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-7xl font-semibold leading-none tracking-tight sm:text-8xl">
            <Contador valor={resultado.pontos} />
            <span className="ml-2 text-2xl font-normal text-suave">pontos</span>
          </p>
          {melhor && (
            <p className="mt-3 text-suave">
              Melhor achado: <strong className="text-tinta">{melhor.nome}</strong> (+{melhor.pontos})
            </p>
          )}
        </div>
        <pre className="font-sans text-2xl leading-tight" aria-label="Grelha de raridades">
          {grelha(resultado.rondas)}
        </pre>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-papel p-4 ring-1 ring-linha">
          <p className="text-xs uppercase tracking-wider text-suave">Sequência</p>
          <p className="font-display text-3xl font-semibold">
            {seq.atual} <span className="text-base font-normal text-suave">{seq.atual === 1 ? "dia" : "dias"}</span>
          </p>
          <p className="text-xs text-suave">Melhor: {seq.melhor}</p>
        </div>
        <div className="rounded-xl bg-papel p-4 ring-1 ring-linha">
          <p className="text-xs uppercase tracking-wider text-suave">A tua média</p>
          <p className="font-display text-3xl font-semibold">{media}</p>
          <p className="text-xs text-suave">{historico.length} {historico.length === 1 ? "desafio jogado" : "desafios jogados"}</p>
        </div>
        <div className="rounded-xl bg-azul p-4 text-papel">
          <p className="text-xs uppercase tracking-wider text-papel/80">Próximo Daily Dive</p>
          <p className="text-3xl">
            <Relogio />
          </p>
          <p className="text-xs text-papel/80">à meia-noite de Lisboa</p>
        </div>
      </div>

      {/* partilhar */}
      <section className="mt-8 rounded-2xl border-2 border-tinta bg-papel p-5 shadow-[4px_4px_0_#13202a]">
        <h2 className="font-display text-2xl font-semibold">Desafia os amigos</h2>
        <p className="mt-1 text-sm text-suave">Quem abrir a tua ligação vê o desafio do dia e, depois de jogar, aparece contigo na classificação.</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={24} placeholder="O teu nome" className="foco flex-1 rounded-xl border border-linha bg-cal px-4 py-3" />
          <button onClick={onPartilhar} className="foco rounded-xl bg-azul px-6 py-3 font-semibold text-papel">
            Partilhar resultado
          </button>
        </div>
        {estado && <p className="mt-2 text-sm text-azul">{estado}</p>}
      </section>

      {/* classificação */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">Classificação do dia</h2>
        <ol className="mt-3 divide-y divide-linha overflow-hidden rounded-2xl bg-papel ring-1 ring-linha">
          {tabela.map((l, i) => (
            <li key={l.nome + i} className={`flex items-center gap-3 px-4 py-3 ${l.eu ? "bg-azul-fundo" : ""}`}>
              <span className="w-6 font-display text-lg text-suave">{i + 1}.</span>
              <span className="flex-1 font-medium">
                {l.nome}
                {l.eu ? " (tu)" : ""}
              </span>
              <span className="hidden whitespace-pre text-[10px] leading-[1.05] sm:block">{l.grelha}</span>
              <span className="font-display text-xl font-semibold tabular-nums">{l.pontos}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-suave">
          {amigos.length === 0 ? "Ainda não tens amigos nesta classificação: partilha o teu resultado e pede-lhes que façam o mesmo. " : ""}
          A classificação geral, com todos os jogadores, chega com a próxima fase do jogo (precisa de servidor).
        </p>
      </section>

      {/* comparar com dias anteriores */}
      {ultimos.length > 1 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold">Os teus últimos dias</h2>
          <div className="mt-4 flex h-40 items-end gap-2">
            {ultimos.map((r) => (
              <div key={r.data} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs tabular-nums text-suave">{r.pontos}</span>
                <div className={`w-full rounded-t-md ${r.data === resultado.data ? "bg-azul" : "bg-tinta/20"}`} style={{ height: `${Math.max(6, (r.pontos / maximo) * 100)}%` }} />
                <span className="text-[10px] text-suave">n.º {r.numero}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">As tuas respostas</h2>
        <div className="mt-3 grid gap-3">
          {resultado.rondas.map((r) => (
            <ResumoRonda key={r.categoriaId} ronda={r} porRonda={DIVE.respostas} />
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-suave">
          <Azulejo nivel={1} tamanho={14} /> Pontuação fixada no momento em que jogaste (raridade: {resultado.versaoRaridade}, estimativas iniciais).
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/jogar/" className="foco rounded-xl bg-tinta px-6 py-3 font-semibold text-papel">
          Jogar no modo livre
        </Link>
        <Link href="/daily/arquivo/" className="foco rounded-xl px-6 py-3 font-semibold ring-1 ring-linha hover:bg-papel">
          Desafios anteriores
        </Link>
        {!ehHoje && (
          <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/daily/`} className="foco rounded-xl px-6 py-3 font-semibold ring-1 ring-linha hover:bg-papel">
            Desafio de hoje
          </a>
        )}
      </div>
    </div>
  );
}

