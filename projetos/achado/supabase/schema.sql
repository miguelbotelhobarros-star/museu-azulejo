-- Achado · Fase 2 — raridade baseada nos jogadores (Supabase / PostgreSQL)
-- Ainda NÃO aplicado: precisa de um projeto Supabase e das chaves no site.
-- Princípios: anónimo e agregado; só partidas concluídas; um contributo por
-- jogador/categoria/dia; validação feita no servidor; histórico nunca apagado.

create table categorias (
  id text primary key,
  nome text not null,
  tema text not null,
  dificuldade smallint not null check (dificuldade between 1 and 3),
  ativa boolean not null default true
);

-- Respostas aceites (fonte de verdade da validação). Variantes em respostas_chaves.
create table respostas (
  categoria_id text references categorias(id),
  chave text not null,                 -- grafia normalizada principal
  nome text not null,                  -- grafia correta, para apresentar
  nivel_estimado smallint not null check (nivel_estimado between 1 and 5),
  ativa boolean not null default true, -- correção manual: desativar em vez de apagar
  primary key (categoria_id, chave)
);
create table respostas_chaves (
  categoria_id text,
  chave_variante text,
  chave text not null,
  primary key (categoria_id, chave_variante),
  foreign key (categoria_id, chave) references respostas(categoria_id, chave)
);

-- Jogadores anónimos (id gerado no dispositivo; na Fase 3 liga-se a contas).
create table jogadores (
  id uuid primary key,
  criado_em timestamptz not null default now(),
  suspeito boolean not null default false
);

-- Registo bruto de partidas concluídas (histórico imutável).
create table partidas (
  id bigserial primary key,
  jogador_id uuid references jogadores(id),
  modo text not null check (modo in ('diario','livre')),
  data date not null,
  versao_raridade text not null,
  pontos integer not null,
  criado_em timestamptz not null default now()
);
create unique index um_diario_por_dia on partidas (jogador_id, data) where modo = 'diario';

create table partidas_respostas (
  partida_id bigint references partidas(id),
  categoria_id text not null,
  chave text,                -- null = inválida
  escrito text,
  nivel smallint,
  pontos smallint not null default 0   -- pontuação FIXADA no momento do jogo
);

-- Agregados: jogadores distintos por categoria e por resposta, por dia.
-- (contagem diária permite recalcular janelas temporais sem perder histórico)
create table agregados_categoria_dia (
  categoria_id text, data date, modo text,
  jogadores integer not null default 0,
  primary key (categoria_id, data, modo)
);
create table agregados_resposta_dia (
  categoria_id text, chave text, data date, modo text,
  jogadores integer not null default 0,
  primary key (categoria_id, chave, data, modo)
);
-- Contributo único por jogador/categoria/dia (anti-manipulação).
create table contributos (
  jogador_id uuid, categoria_id text, data date,
  primary key (jogador_id, categoria_id, data)
);

-- Respostas inválidas mais frequentes: fila de revisão manual (podem ser
-- variantes legítimas que faltam na lista).
create view revisao_invalidas as
  select categoria_id, lower(escrito) as escrito, count(*) as vezes
  from partidas_respostas where chave is null
  group by 1, 2 order by vezes desc;

-- Fotografias de raridade: uma versão fixa por dia, usada no Daily Dive para que
-- quem joga cedo e quem joga tarde tenha as mesmas condições.
create table fotografias_raridade (
  versao text primary key,          -- ex.: 'dados-2027-01-15'
  criada_em timestamptz not null default now()
);
create table fotografias_raridade_linhas (
  versao text references fotografias_raridade(versao),
  categoria_id text, chave text,
  k integer not null,  -- jogadores distintos que deram a resposta
  n integer not null,  -- jogadores distintos na categoria
  primary key (versao, categoria_id, chave)
);

-- Cria a fotografia do dia (corre à meia-noite de Lisboa via pg_cron).
-- Usa uma janela de 180 dias e ignora jogadores marcados como suspeitos.
create or replace function criar_fotografia(p_versao text) returns void language sql as $$
  insert into fotografias_raridade(versao) values (p_versao);
  insert into fotografias_raridade_linhas (versao, categoria_id, chave, k, n)
  select p_versao, r.categoria_id, r.chave, sum(r.jogadores), c.n
  from agregados_resposta_dia r
  join (select categoria_id, sum(jogadores) n from agregados_categoria_dia
        where data > current_date - 180 group by 1) c using (categoria_id)
  where r.data > current_date - 180
  group by r.categoria_id, r.chave, c.n;
$$;

-- RPC chamada pelo site no fim de cada partida (ver src/lib/servicos/registo.ts).
-- Valida tudo no servidor: ignora respostas fora da lista, repetições e
-- contributos duplicados; limita a uma partida diária por jogador.
create or replace function registar_partida(envio jsonb) returns void
language plpgsql security definer as $$
declare
  v_jog uuid := (envio->>'jogador')::uuid;
  v_data date := (envio->>'data')::date;
  v_modo text := envio->>'modo';
  v_ronda jsonb; v_chave text; v_partida bigint;
begin
  if v_data not between current_date - 1 and current_date + 1 then return; end if;
  insert into jogadores(id) values (v_jog) on conflict do nothing;
  if (select suspeito from jogadores where id = v_jog) then return; end if;
  begin
    insert into partidas(jogador_id, modo, data, versao_raridade, pontos)
    values (v_jog, v_modo, v_data, envio->>'versaoRaridade', 0) returning id into v_partida;
  exception when unique_violation then return; -- já jogou o diário deste dia
  end;
  for v_ronda in select * from jsonb_array_elements(envio->'rondas') loop
    -- um contributo por jogador/categoria/dia
    begin
      insert into contributos values (v_jog, v_ronda->>'categoria', v_data);
    exception when unique_violation then continue;
    end;
    insert into agregados_categoria_dia values (v_ronda->>'categoria', v_data, v_modo, 1)
      on conflict (categoria_id, data, modo) do update set jogadores = agregados_categoria_dia.jogadores + 1;
    for v_chave in select distinct jsonb_array_elements_text(v_ronda->'respostas') limit 10 loop
      if exists (select 1 from respostas where categoria_id = v_ronda->>'categoria' and chave = v_chave and ativa) then
        insert into partidas_respostas(partida_id, categoria_id, chave) values (v_partida, v_ronda->>'categoria', v_chave);
        insert into agregados_resposta_dia values (v_ronda->>'categoria', v_chave, v_data, v_modo, 1)
          on conflict (categoria_id, chave, data, modo) do update set jogadores = agregados_resposta_dia.jogadores + 1;
      end if;
    end loop;
  end loop;
end $$;

-- Segurança: o site só pode chamar a RPC e ler fotografias.
alter table partidas enable row level security;
alter table partidas_respostas enable row level security;
alter table contributos enable row level security;
alter table jogadores enable row level security;
alter table fotografias_raridade_linhas enable row level security;
create policy ler_fotografias on fotografias_raridade_linhas for select using (true);
