# Achado — arquitetura

Jogo de palavras português de categorias e raridade, do universo do Museu Nacional do Azulejo.
Next.js 16 (App Router, export estático) · React 19 · TypeScript · Tailwind CSS 4 · Vitest.

## Estrutura

```
src/data/tipos.ts              modelo de dados (categorias, respostas, níveis)
src/data/categorias/*.ts       base de dados: 64 categorias, ~11 000 respostas, por tema
src/lib/normalizar.ts          normalização (acentos, maiúsculas, hífenes, artigos, plural, gralhas)
src/lib/catalogo.ts            carrega as categorias e indexa variantes
src/lib/validar.ts             validação por lista fechada + pista «isso é de outra categoria»
src/lib/raridade.ts            níveis, fórmula de pontos, suavização bayesiana, FonteRaridade
src/lib/diario.ts              Daily Dive determinístico por data (fuso de Lisboa)
src/lib/armazenamento.ts       resultados, sequência, partidas e amigos (localStorage)
src/lib/partilha.ts            grelha de emojis e ligações de amigos
src/lib/servicos/registo.ts    envio anónimo de partidas (Fase 2; inativo sem servidor)
src/components/                Ronda (motor de jogo), Azulejo, CartaCategoria, …
src/app/                       páginas: início, daily, daily/arquivo, jogar, estatisticas, regras, categorias
supabase/schema.sql            esquema e RPC da Fase 2 (não aplicado)
tests/                         testes da base de dados e do motor
```

## Formato das categorias

`respostas: [comuns, pouco comuns, raras, muito raras, extraordinárias]`, cada nível uma
string com respostas separadas por `;` e variantes aceites com `=` (`"Vila Nova de Gaia=Gaia"`).
O nível é a **estimativa inicial**. `npm test` falha se houver respostas repetidas ou
variantes em conflito dentro de uma categoria, ou categorias com menos de 25 respostas.

## Pontuação

`pontos = 10 + 90 · ln(0,5/p) / ln(0,5/0,002)`, limitado a 10–100, onde `p` é a partilha
de jogadores que dão a resposta na categoria. Níveis: Comum ≥15 %, Pouco comum 6–15 %,
Rara 2–6 %, Muito rara 0,6–2 %, Extraordinária <0,6 %.
Com dados reais: `p = (k + 1000·p₀) / (n + 1000)` (a estimativa vale 1000 jogadores virtuais).
Percentagens só aparecem a partir de 300 jogadores na categoria. A pontuação fica gravada
em cada resultado e nunca é recalculada.

## Fases

1. **Feita.** Jogo completo sem servidor: Daily Dive, arquivo, sequência, partilha,
   classificação de amigos por ligação, modo livre (até 6 jogadores à vez, desafios por
   ligação), estatísticas locais, raridade por estimativas.
2. **Raridade real.** Criar projeto Supabase, aplicar `supabase/schema.sql`, carregar as
   categorias (script a partir de `src/data`), definir `NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` no build, agendar `criar_fotografia` à meia-noite de
   Lisboa e implementar uma `FonteRaridade` que lê a fotografia do dia.
3. **Social.** Contas (Supabase Auth), classificação diária global, histórico sincronizado,
   salas privadas em tempo real com código de convite (Supabase Realtime).

## Publicar

```
npm install && npm test && npm run build      # gera out/
rm -rf ../../jogos/achado && cp -r out ../../jogos/achado
```
O `BASE_PATH` por omissão é `/museu-azulejo/jogos/achado` (GitHub Pages).
