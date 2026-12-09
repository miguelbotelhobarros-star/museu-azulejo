import type { Metadata } from "next";
import Link from "next/link";
import type { Nivel } from "@/data/tipos";
import { ALFA, MIN_JOGADORES_CONFIANCA, NIVEIS, PONTOS_MAX, PONTOS_MIN, pontosDePartilha } from "@/lib/raridade";
import { DIVE } from "@/lib/diario";
import { Azulejo } from "@/components/Azulejo";

export const metadata: Metadata = { title: "Regras — Achado" };

const pct = (x: number) => `${(x * 100).toLocaleString("pt-PT", { maximumFractionDigits: 1 })}%`;

export default function Regras() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <h1 className="font-display text-5xl font-semibold tracking-tight">Regras</h1>
      <p className="mt-3 text-lg text-suave">Achado é um jogo de categorias em que o que conta não é só acertar: é lembrar-se do que os outros não se lembram.</p>

      <h2 className="mt-10 font-display text-3xl font-semibold">1. Responder</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>Cada carta mostra uma categoria e a regra do que conta. Escreve respostas e carrega em «Enviar» (ou na tecla Enter).</li>
        <li>Maiúsculas, acentos, hífenes e espaços não importam: «evora», «Évora» e «ÉVORA» são a mesma resposta. Singular e plural também contam como a mesma.</li>
        <li>Pequenos erros de escrita em palavras compridas são corrigidos (e avisamos-te). Palavras inventadas nunca contam.</li>
        <li>Só são aceites respostas que pertençam mesmo à categoria. Numa categoria de cidades, uma região, um distrito ou um país não contam — e dizemos-te a que categoria a tua resposta pertenceria.</li>
        <li>Usamos português de Portugal, com o Priberam e a Infopédia como referência. Variantes e sinónimos aceites (por exemplo «Gaia» para Vila Nova de Gaia) estão listados um a um.</li>
      </ul>

      <h2 className="mt-10 font-display text-3xl font-semibold">2. Raridade</h2>
      <p className="mt-3">
        A raridade de uma resposta é a percentagem de jogadores que a dão <em>naquela categoria</em>. «Lisboa» é comum entre as cidades, mas seria extraordinária noutra categoria. Há cinco níveis:
      </p>
      <table className="mt-4 w-full overflow-hidden rounded-2xl bg-papel text-sm ring-1 ring-linha">
        <thead className="bg-cal text-left text-xs uppercase tracking-wider text-suave">
          <tr>
            <th className="px-4 py-2">Nível</th>
            <th className="px-4 py-2">Jogadores que a dão</th>
            <th className="px-4 py-2 text-right">Pontos</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-linha">
          {([1, 2, 3, 4, 5] as Nivel[]).map((n) => (
            <tr key={n}>
              <td className="px-4 py-2.5">
                <span className="inline-flex items-center gap-2 font-medium">
                  <Azulejo nivel={n} tamanho={24} /> {NIVEIS[n].nome}
                </span>
              </td>
              <td className="px-4 py-2.5">{n === 1 ? `${pct(NIVEIS[n].min)} ou mais` : n === 5 ? `menos de ${pct(NIVEIS[n].max)}` : `${pct(NIVEIS[n].min)} a ${pct(NIVEIS[n].max)}`}</td>
              <td className="px-4 py-2.5 text-right tabular-nums">
                {n === 5 ? `${pontosDePartilha(NIVEIS[n].max)}–${PONTOS_MAX}` : `${pontosDePartilha(NIVEIS[n].max)}–${pontosDePartilha(NIVEIS[n].min)}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mt-10 font-display text-3xl font-semibold">3. Pontuação</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>
          Cada resposta válida vale entre <strong>{PONTOS_MIN}</strong> e <strong>{PONTOS_MAX}</strong> pontos. A escala é logarítmica: sempre que a percentagem de jogadores que dá a resposta cai para metade, ganhas mais ou menos o mesmo número de pontos extra (cerca de 11). Assim, raro compensa, mas uma resposta comum nunca vale zero.
        </li>
        <li>Respostas inválidas e repetidas valem 0. No Daily Dive, cada resposta inválida tira {DIVE.penalizacao} segundos ao relógio.</li>
        <li>A pontuação de cada resposta fica fixada no momento em que a dás. Se a raridade mudar depois, os resultados antigos não mudam.</li>
      </ul>

      <h2 className="mt-10 font-display text-3xl font-semibold">4. Estimativas e dados reais</h2>
      <div className="mt-3 rounded-2xl bg-ocre-claro p-5">
        <p>
          <strong>Nesta versão, a raridade é uma estimativa.</strong> Ainda não há jogadores suficientes, por isso cada resposta tem um nível estimado à mão. Enquanto for assim, mostramos o nível (Comum, Rara…) mas nunca percentagens exatas, e escrevemos «estimativa» junto de cada resposta.
        </p>
      </div>
      <p className="mt-4">
        Quando o jogo receber respostas reais, a raridade passa a misturar a estimativa com os dados: a estimativa conta como {ALFA.toLocaleString("pt-PT")} jogadores «virtuais». Com poucos jogadores, quase nada muda; com dezenas de milhares, mandam os dados reais. Só se mostram percentagens a partir de {MIN_JOGADORES_CONFIANCA} jogadores numa categoria. Contam apenas jogadores distintos e partidas concluídas, uma vez por dia e por categoria, para que ninguém consiga manipular a raridade repetindo respostas.
      </p>

      <h2 className="mt-10 font-display text-3xl font-semibold">5. Daily Dive</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>
          Todos os dias à meia-noite (hora de Lisboa) há um novo desafio, igual para todos: {DIVE.categorias} categorias — uma de cada tema, da mais fácil para a mais difícil — com {DIVE.respostas} respostas e {DIVE.segundos} segundos em cada uma.
        </li>
        <li>Só se pode jogar uma vez. Se saíres a meio, a categoria em curso fecha com as respostas que já deste.</li>
        <li>Jogar no próprio dia mantém a tua sequência. No arquivo podes jogar os desafios que perdeste, mas esses não contam para a sequência.</li>
        <li>As categorias não se repetem antes de todas as do mesmo tema terem saído.</li>
        <li>A raridade usada é uma versão fixa durante o dia inteiro, para que quem joga cedo e quem joga tarde tenha as mesmas condições.</li>
        <li>Partilha a tua grelha: quem abrir a ligação passa a ver-te na classificação de amigos.</li>
      </ul>
      <p className="mt-4 text-2xl leading-none">⬜ 🟦 🟪 🟧 🟨 ⬛</p>
      <p className="mt-1 text-sm text-suave">Na grelha: Comum, Pouco comum, Rara, Muito rara, Extraordinária e sem resposta.</p>

      <h2 className="mt-10 font-display text-3xl font-semibold">6. Modo livre</h2>
      <p className="mt-3">Escolhe temas, dificuldade ou categorias uma a uma, o número de categorias, o tempo e o número de respostas. Podes jogar com até 6 pessoas à vez no mesmo dispositivo, ou criar uma ligação de desafio para os amigos jogarem as mesmas categorias.</p>

      <p className="mt-12">
        <Link href="/daily/" className="foco rounded-xl bg-azul px-6 py-3 font-semibold text-papel">
          Jogar o Daily Dive
        </Link>
      </p>
    </article>
  );
}
