/* Banco do painel do professor e da coordenação (Supabase).
   As tabelas ficam no esquema "privado", que a internet não enxerga. O jogo e o painel
   só conseguem chamar as funções bb_*, e cada função confere o código ou a chave.
   - aluno: código de 8 letras/números; serve só para enviar respostas.
   - professor, coordenador e admin: chave de 16; o banco guarda só o resumo (hash) dela. */
create extension if not exists pgcrypto with schema extensions;
create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create table privado.escolas(
  id bigint generated always as identity primary key,
  nome text not null check(length(nome) between 1 and 80),
  criada_em timestamptz not null default now());

create table privado.acessos(
  id bigint generated always as identity primary key,
  papel text not null check(papel in('admin','coordenador','professor')),
  escola_id bigint references privado.escolas on delete cascade,
  nome text not null check(length(nome) between 1 and 60),
  chave_hash text not null unique,
  criado_em timestamptz not null default now(),
  check((papel='admin')=(escola_id is null)));
create index on privado.acessos(escola_id);

create table privado.turmas(
  id bigint generated always as identity primary key,
  escola_id bigint not null references privado.escolas on delete cascade,
  nome text not null check(length(nome) between 1 and 40),
  ano text not null check(ano ~ '^[a-z0-9]{1,8}$'),
  foco jsonb not null default '[]',
  criada_em timestamptz not null default now());
create index on privado.turmas(escola_id);

create table privado.turma_professores(
  turma_id bigint not null references privado.turmas on delete cascade,
  acesso_id bigint not null references privado.acessos on delete cascade,
  primary key(turma_id,acesso_id));
create index on privado.turma_professores(acesso_id);

create table privado.alunos(
  id bigint generated always as identity primary key,
  turma_id bigint not null references privado.turmas on delete cascade,
  nome text not null check(length(nome) between 1 and 60),
  codigo text not null unique check(codigo ~ '^[A-Z2-9]{8}$'),
  criado_em timestamptz not null default now());
create index on privado.alunos(turma_id);

create table privado.respostas(
  id uuid primary key,
  aluno_id bigint not null references privado.alunos on delete cascade,
  questao text not null check(questao ~ '^[a-z0-9-]{3,40}$'),
  certa boolean not null,
  opcao smallint check(opcao between 0 and 5),
  quando timestamptz not null,
  recebida_em timestamptz not null default now());
create index on privado.respostas(aluno_id,questao,quando);

alter table privado.escolas enable row level security;
alter table privado.acessos enable row level security;
alter table privado.turmas enable row level security;
alter table privado.turma_professores enable row level security;
alter table privado.alunos enable row level security;
alter table privado.respostas enable row level security;

/* ---------- ajudantes (só uso interno) ---------- */
-- 32 símbolos, sem I, O, 0 e 1, que se confundem no papel
create function privado.sortear(n int) returns text language sql volatile set search_path='' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789',(get_byte(b,i)&31)+1,1),'')
  from (select extensions.gen_random_bytes(n) b) s, generate_series(0,n-1) i $$;
create function privado.limpar(t text) returns text language sql immutable set search_path='' as $$
  select regexp_replace(upper(coalesce(t,'')),'[^A-Z0-9]','','g') $$;
create function privado.resumo(chave text) returns text language sql immutable set search_path='' as $$
  select encode(sha256(convert_to(privado.limpar(chave),'UTF8')),'hex') $$;
create function privado.quem(chave text) returns privado.acessos language plpgsql stable set search_path='' as $$
declare a privado.acessos;
begin
  select * into a from privado.acessos where chave_hash=privado.resumo(chave);
  if a.id is null then raise exception 'Chave de acesso não encontrada.'; end if;
  return a;
end $$;
create function privado.exigir_turma(a privado.acessos, t bigint) returns privado.turmas language plpgsql stable set search_path='' as $$
declare r privado.turmas;
begin
  select * into r from privado.turmas x where x.id=t and x.escola_id=a.escola_id
    and (a.papel='coordenador' or exists(select 1 from privado.turma_professores p where p.turma_id=x.id and p.acesso_id=a.id));
  if r.id is null then raise exception 'Turma não encontrada para este acesso.'; end if;
  return r;
end $$;
create function privado.exigir_aluno(a privado.acessos, al bigint) returns privado.alunos language plpgsql stable set search_path='' as $$
declare r privado.alunos;
begin
  select * into r from privado.alunos where id=al;
  if r.id is null then raise exception 'Aluno não encontrado.'; end if;
  perform privado.exigir_turma(a,r.turma_id);
  return r;
end $$;
create function privado.novo_acesso(p text, e bigint, n text) returns text language plpgsql volatile set search_path='' as $$
declare c text:=privado.sortear(16);
begin
  insert into privado.acessos(papel,escola_id,nome,chave_hash) values(p,e,trim(n),privado.resumo(c));
  return c;
end $$;
create function privado.codigo_livre() returns text language plpgsql volatile set search_path='' as $$
declare c text;
begin
  loop c:=privado.sortear(8); exit when not exists(select 1 from privado.alunos where codigo=c); end loop;
  return c;
end $$;

/* ---------- jogo ---------- */
-- confere o código e devolve só os temas que o professor pediu
create function public.bb_aluno(codigo text) returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce((select jsonb_build_object('ok',true,'ano',t.ano,'foco',t.foco)
    from privado.alunos a join privado.turmas t on t.id=a.turma_id where a.codigo=privado.limpar(bb_aluno.codigo)),'{"ok":false}') $$;

-- respostas: [{id,q,c,o,t}]; repetir o envio não duplica, por causa do id
create function public.bb_enviar(codigo text, respostas jsonb) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare a privado.alunos; r jsonb; n int:=0; d timestamptz;
begin
  select x.* into a from privado.alunos x where x.codigo=privado.limpar(bb_enviar.codigo);
  if a.id is null then return '{"ok":false}'; end if;
  if jsonb_typeof(respostas) is distinct from 'array' or jsonb_array_length(respostas)>100 then raise exception 'Envio inválido.'; end if;
  if (select count(*) from privado.respostas x where x.aluno_id=a.id and x.recebida_em>now()-interval '1 day')<3000 then
    for r in select * from jsonb_array_elements(respostas) loop
      begin
        d:=(r->>'t')::timestamptz;
        if d is null or d>now()+interval '10 minutes' or d<now()-interval '1 year' then d:=now(); end if;
        insert into privado.respostas(id,aluno_id,questao,certa,opcao,quando)
          values((r->>'id')::uuid,a.id,r->>'q',(r->>'c')::boolean,(r->>'o')::smallint,d) on conflict(id) do nothing;
        n:=n+1;
      exception when data_exception or integrity_constraint_violation then null; -- resposta malformada: ignora só ela
      end;
    end loop;
  end if;
  return (select jsonb_build_object('ok',true,'aceitas',n,'foco',t.foco) from privado.turmas t where t.id=a.turma_id);
end $$;

/* ---------- painel ---------- */
create function public.bb_entrar(chave text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave);
begin
  return jsonb_build_object('papel',a.papel,'nome',a.nome,
    'escola',(select nome from privado.escolas where id=a.escola_id),
    'turmas',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'nome',t.nome,'ano',t.ano,'foco',t.foco,
        'alunos',(select count(*) from privado.alunos x where x.turma_id=t.id),
        'professores',(select coalesce(jsonb_agg(p.acesso_id),'[]') from privado.turma_professores p where p.turma_id=t.id)) order by t.nome)
      from privado.turmas t where t.escola_id=a.escola_id and (a.papel='coordenador'
        or exists(select 1 from privado.turma_professores p where p.turma_id=t.id and p.acesso_id=a.id))),'[]'),
    'professores',case when a.papel='coordenador' then coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'nome',x.nome) order by x.nome)
      from privado.acessos x where x.escola_id=a.escola_id and x.papel='professor'),'[]') end,
    'escolas',case when a.papel='admin' then coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'nome',e.nome,
        'coordenadores',(select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'nome',x.nome) order by x.nome),'[]') from privado.acessos x where x.escola_id=e.id and x.papel='coordenador')) order by e.nome)
      from privado.escolas e),'[]') end);
end $$;

create function public.bb_criar_escola(chave text, nome text) returns bigint language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); r bigint;
begin
  if a.papel<>'admin' then raise exception 'Sem permissão.'; end if;
  insert into privado.escolas(nome) values(trim(bb_criar_escola.nome)) returning id into r;
  return r;
end $$;

-- admin cria coordenador numa escola; coordenador cria professor na sua. A chave só aparece aqui.
create function public.bb_criar_acesso(chave text, nome text, escola bigint default null) returns text language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave);
begin
  if a.papel='admin' and escola is not null then return privado.novo_acesso('coordenador',escola,nome); end if;
  if a.papel='coordenador' then return privado.novo_acesso('professor',a.escola_id,nome); end if;
  raise exception 'Sem permissão.';
end $$;

create function privado.exigir_acesso(a privado.acessos, alvo bigint) returns void language plpgsql stable set search_path='' as $$
begin
  if not exists(select 1 from privado.acessos x where x.id=alvo and
    ((a.papel='admin' and x.papel='coordenador') or (a.papel='coordenador' and x.papel='professor' and x.escola_id=a.escola_id)))
  then raise exception 'Sem permissão.'; end if;
end $$;

-- sem "acesso", troca a própria chave; a antiga para de funcionar na hora
create function public.bb_nova_chave(chave text, acesso bigint default null) returns text language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); c text:=privado.sortear(16);
begin
  if acesso is not null then perform privado.exigir_acesso(a,acesso); end if;
  update privado.acessos set chave_hash=privado.resumo(c) where id=coalesce(acesso,a.id);
  return c;
end $$;

create function public.bb_remover_acesso(chave text, acesso bigint) returns void language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave);
begin
  perform privado.exigir_acesso(a,acesso);
  delete from privado.acessos where id=acesso;
end $$;

create function public.bb_criar_turma(chave text, nome text, ano text) returns bigint language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); r bigint;
begin
  if a.papel='admin' then raise exception 'Sem permissão.'; end if;
  insert into privado.turmas(escola_id,nome,ano) values(a.escola_id,trim(bb_criar_turma.nome),bb_criar_turma.ano) returning id into r;
  if a.papel='professor' then insert into privado.turma_professores values(r,a.id); end if;
  return r;
end $$;

create function public.bb_professores_da_turma(chave text, turma bigint, professores bigint[]) returns void language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); t privado.turmas:=privado.exigir_turma(a,turma);
begin
  if a.papel<>'coordenador' then raise exception 'Sem permissão.'; end if;
  delete from privado.turma_professores where turma_id=t.id;
  insert into privado.turma_professores select t.id,x.id from privado.acessos x
    where x.id=any(professores) and x.escola_id=a.escola_id and x.papel='professor';
end $$;

-- foco: temas que o jogo passa a oferecer como tarefa, ex.: ["mat:Frações"]
create function public.bb_foco(chave text, turma bigint, foco jsonb) returns void language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); t privado.turmas:=privado.exigir_turma(a,turma);
begin
  if jsonb_typeof(foco) is distinct from 'array' or jsonb_array_length(foco)>10
    or exists(select 1 from jsonb_array_elements(foco) e where jsonb_typeof(e)<>'string' or length(e#>>'{}')>90)
  then raise exception 'Escolha até 10 temas.'; end if;
  update privado.turmas x set foco=bb_foco.foco where x.id=t.id;
end $$;

create function public.bb_remover_turma(chave text, turma bigint) returns void language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); t privado.turmas:=privado.exigir_turma(a,turma);
begin
  if a.papel<>'coordenador' then raise exception 'Só a coordenação pode apagar uma turma.'; end if;
  delete from privado.turmas where id=t.id;
end $$;

create function public.bb_alunos(chave text, turma bigint) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); t privado.turmas:=privado.exigir_turma(a,turma);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'nome',x.nome,'codigo',x.codigo,
    'ultima',(select max(r.quando) from privado.respostas r where r.aluno_id=x.id)) order by x.nome,x.id) from privado.alunos x where x.turma_id=t.id),'[]');
end $$;

create function public.bb_criar_alunos(chave text, turma bigint, nomes text[]) returns int language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); t privado.turmas:=privado.exigir_turma(a,turma); n text; q int:=0;
begin
  if coalesce(array_length(nomes,1),0)+(select count(*) from privado.alunos x where x.turma_id=t.id)>80 then raise exception 'Cada turma pode ter até 80 alunos.'; end if;
  foreach n in array nomes loop
    if trim(n)<>'' then
      insert into privado.alunos(turma_id,nome,codigo) values(t.id,left(trim(n),60),privado.codigo_livre()); q:=q+1;
    end if;
  end loop;
  return q;
end $$;

create function public.bb_novo_codigo(chave text, aluno bigint) returns text language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); x privado.alunos:=privado.exigir_aluno(a,aluno); c text:=privado.codigo_livre();
begin
  update privado.alunos set codigo=c where id=x.id;
  return c;
end $$;

create function public.bb_remover_aluno(chave text, aluno bigint) returns void language plpgsql volatile security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave); x privado.alunos:=privado.exigir_aluno(a,aluno);
begin
  delete from privado.alunos where id=x.id;
end $$;

-- uma linha por aluno e questão: [turma, aluno, questão, acertou na 1ª vez, acertou depois, opção marcada na 1ª vez]
-- sem turma, traz todas as turmas que o acesso enxerga; "desde" vale para a data da 1ª resposta
create function public.bb_resultados(chave text, turma bigint default null, desde timestamptz default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a privado.acessos:=privado.quem(chave);
begin
  if turma is not null then perform privado.exigir_turma(a,turma); end if;
  return coalesce((select jsonb_agg(jsonb_build_array(z.turma_id,z.aluno_id,z.questao,z.pri::int,z.alg::int,z.opcao)) from (
    select distinct on(r.aluno_id,r.questao) x.turma_id,r.aluno_id,r.questao,r.certa pri,r.opcao,r.quando,
      bool_or(r.certa) over(partition by r.aluno_id,r.questao) alg
    from privado.respostas r join privado.alunos x on x.id=r.aluno_id join privado.turmas t on t.id=x.turma_id
    where t.escola_id=a.escola_id and (bb_resultados.turma is null or t.id=bb_resultados.turma)
      and (a.papel='coordenador' or exists(select 1 from privado.turma_professores p where p.turma_id=t.id and p.acesso_id=a.id))
    order by r.aluno_id,r.questao,r.quando,r.recebida_em) z where desde is null or z.quando>=desde),'[]');
end $$;

/* ---------- permissões ---------- */
revoke all on all tables in schema privado from public, anon, authenticated;
revoke execute on all functions in schema privado from public, anon, authenticated;
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'bb\_%' loop
    execute format('revoke execute on function %s from public, authenticated',f);
    execute format('grant execute on function %s to anon',f);
  end loop;
end $$;
