-- Schema preparation only. Apply this once in the future Supabase project.
-- Anonymous browsers never receive direct table or RPC access.
create table public.hku_lb_players (
 id uuid primary key default gen_random_uuid(),
 device_id uuid not null unique,
 secret_hash text not null check (secret_hash ~ '^[0-9a-f]{64}$'),
 nickname text not null check (char_length(nickname) between 2 and 16),
 name_key text not null unique check (char_length(name_key) between 2 and 32),
 created_at timestamptz not null default now(),
 last_submit_at timestamptz
);

create table public.hku_lb_submissions (
 player_id uuid not null references public.hku_lb_players(id),
 run_id text not null check (run_id ~ '^[A-Za-z0-9][A-Za-z0-9:_.-]{0,159}$'),
 payload jsonb not null,
 stars_tenths integer not null check (stars_tenths between 10 and 50),
 score integer not null check (score between 0 and 100),
 completed_at bigint not null check (completed_at between 0 and 8640000000000000),
 received_at timestamptz not null default now(),
 primary key (player_id,run_id)
);

create table public.hku_lb_best (
 player_id uuid primary key references public.hku_lb_players(id),
 run_id text not null,
 stars_tenths integer not null check (stars_tenths between 10 and 50),
 score integer not null check (score between 0 and 100),
 completed_at bigint not null,
 foreign key (player_id,run_id) references public.hku_lb_submissions(player_id,run_id)
);
create index hku_lb_best_order on public.hku_lb_best (stars_tenths desc,score desc,completed_at,run_id,player_id);

alter table public.hku_lb_players enable row level security;
alter table public.hku_lb_submissions enable row level security;
alter table public.hku_lb_best enable row level security;
revoke all on public.hku_lb_players,public.hku_lb_submissions,public.hku_lb_best from public,anon,authenticated;
grant select,insert,update on public.hku_lb_players,public.hku_lb_submissions,public.hku_lb_best to service_role;

-- A private ranked projection: one current best per browser identity.
create view public.hku_lb_ranked as
select
 rank() over (order by b.stars_tenths desc,b.score desc) as rank,
 p.id as player_id,p.nickname,b.stars_tenths,b.score,b.completed_at,b.run_id,
 s.payload - 'chapters' - 'kind' - 'assistedChapters' - 'skippedChapters' as run
from public.hku_lb_best b
join public.hku_lb_players p on p.id=b.player_id
join public.hku_lb_submissions s on s.player_id=b.player_id and s.run_id=b.run_id;
revoke all on public.hku_lb_ranked from public,anon,authenticated;
grant select on public.hku_lb_ranked to service_role;

create function public.hku_lb_register_player(p_device_id uuid,p_secret_hash text,p_nickname text,p_name_key text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
 v_player public.hku_lb_players%rowtype;
begin
 if p_secret_hash is null or p_nickname is null or p_name_key is null
  or p_secret_hash !~ '^[0-9a-f]{64}$' or char_length(p_nickname) not between 2 and 16
  or char_length(p_name_key) not between 2 and 32 or p_device_id is null then
  return jsonb_build_object('error','invalid-device');
 end if;
 select * into v_player from public.hku_lb_players where device_id=p_device_id for update;
 if found then
  if v_player.secret_hash<>p_secret_hash then return jsonb_build_object('error','invalid-device'); end if;
  -- A retry after a lost registration response returns the first bound alias.
  return jsonb_build_object('version',1,'player',jsonb_build_object('playerId',v_player.id,'nickname',v_player.nickname));
 end if;
 begin
  insert into public.hku_lb_players(device_id,secret_hash,nickname,name_key)
   values(p_device_id,p_secret_hash,p_nickname,p_name_key)
   on conflict(device_id) do nothing returning * into v_player;
 exception when unique_violation then
  return jsonb_build_object('error','nickname-taken');
 end;
 if v_player.id is null then
  select * into v_player from public.hku_lb_players where device_id=p_device_id for update;
  if not found or v_player.secret_hash<>p_secret_hash then return jsonb_build_object('error','invalid-device'); end if;
 end if;
 return jsonb_build_object('version',1,'player',jsonb_build_object('playerId',v_player.id,'nickname',v_player.nickname));
end;
$$;

create function public.hku_lb_global(p_offset integer default 0,p_limit integer default 25)
returns jsonb
language sql stable security definer set search_path = ''
as $$
 select jsonb_build_object(
  'version',1,'offset',greatest(0,p_offset),'limit',greatest(1,least(100,p_limit)),
  'total',(select count(*) from public.hku_lb_best),
  'entries',coalesce((select jsonb_agg(q.entry order by q.stars_tenths desc,q.score desc,q.completed_at,q.run_id,q.player_id)
   from (select jsonb_build_object('rank',r.rank,'playerId',r.player_id,'nickname',r.nickname,'run',r.run) as entry,
    r.stars_tenths,r.score,r.completed_at,r.run_id,r.player_id
    from public.hku_lb_ranked r
    order by r.stars_tenths desc,r.score desc,r.completed_at,r.run_id,r.player_id
    offset greatest(0,p_offset) limit greatest(1,least(100,p_limit))) q),'[]'::jsonb)
 );
$$;

create function public.hku_lb_me(p_device_id uuid,p_secret_hash text)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare v_id uuid; v_entry jsonb;
begin
 select id into v_id from public.hku_lb_players where device_id=p_device_id and secret_hash=p_secret_hash;
 if not found then return jsonb_build_object('error','invalid-device'); end if;
 select jsonb_build_object('rank',r.rank,'playerId',r.player_id,'nickname',r.nickname,'run',r.run)
  into v_entry from public.hku_lb_ranked r where r.player_id=v_id;
 return jsonb_build_object('version',1,'entry',v_entry);
end;
$$;

create function public.hku_lb_submit_best(p_device_id uuid,p_secret_hash text,p_run jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
 v_player public.hku_lb_players%rowtype;
 v_old public.hku_lb_submissions%rowtype;
 v_best public.hku_lb_best%rowtype;
 v_run_id text; v_stars integer; v_score integer; v_completed bigint;
 v_grade jsonb; v_sum_stars integer:=0; v_sum_score integer:=0; v_chapter text;
 v_improved boolean:=false; v_entry jsonb;
begin
 -- A per-player row lock makes concurrent best submissions serial and atomic.
 if p_secret_hash is null or p_secret_hash !~ '^[0-9a-f]{64}$' then return jsonb_build_object('error','invalid-device'); end if;
 select * into v_player from public.hku_lb_players where device_id=p_device_id for update;
 if not found or v_player.secret_hash<>p_secret_hash then return jsonb_build_object('error','invalid-device'); end if;
 if jsonb_typeof(p_run)<>'object' or not(p_run ?& array['runId','studentId','skillId','routeId','bossDifficulty','stars','score','completedAt','gameVersion','chapters','kind','assistedChapters','skippedChapters'])
  or p_run->>'kind'<>'standard'
  or p_run->'assistedChapters'<>'[]'::jsonb or p_run->'skippedChapters'<>'[]'::jsonb
  or jsonb_typeof(p_run->'chapters')<>'object' then return jsonb_build_object('error','invalid-run'); end if;
 if p_run->>'runId' !~ '^[A-Za-z0-9][A-Za-z0-9:_.-]{0,159}$'
  or p_run->>'studentId' !~ '^(M01|F01|M02|F02|U0[1-9]|U10)$'
  or not (p_run->'skillId'='null'::jsonb or p_run->>'skillId' in ('shield','laser','slow','pulse','aegis','supernova','ant','cannon'))
  or p_run->>'routeId' not in ('admiralty','hku') or p_run->>'bossDifficulty' not in ('standard','hell')
  or p_run->>'gameVersion' !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$' then return jsonb_build_object('error','invalid-run'); end if;
 if (select count(*) from jsonb_object_keys(p_run->'chapters'))<>5 then return jsonb_build_object('error','invalid-run'); end if;
 foreach v_chapter in array array['alarm','metro','runner','classroom','boss'] loop
  v_grade:=p_run->'chapters'->v_chapter;
  if v_grade is null or not(v_grade ?& array['stars','score','mode']) or v_grade->>'mode'<>'standard'
   or jsonb_typeof(v_grade->'stars')<>'number' or jsonb_typeof(v_grade->'score')<>'number'
   or (v_grade->>'stars')::numeric not between 1 and 5 or (v_grade->>'score')::numeric not between 0 and 100
   or (v_grade->>'stars')::numeric<>trunc((v_grade->>'stars')::numeric)
   or (v_grade->>'score')::numeric<>trunc((v_grade->>'score')::numeric)
   then return jsonb_build_object('error','invalid-run'); end if;
  v_sum_stars:=v_sum_stars+(v_grade->>'stars')::integer;
  v_sum_score:=v_sum_score+(v_grade->>'score')::integer;
 end loop;
 if jsonb_typeof(p_run->'stars')<>'number' or jsonb_typeof(p_run->'score')<>'number'
  or jsonb_typeof(p_run->'completedAt')<>'number'
  or (p_run->>'stars')::numeric<>round(v_sum_stars::numeric/5,1)
  or (p_run->>'score')::numeric<>round(v_sum_score::numeric/5)
  or (p_run->>'completedAt')::numeric<>trunc((p_run->>'completedAt')::numeric)
  or (p_run->>'completedAt')::numeric not between 0 and least(8640000000000000,extract(epoch from now())*1000+300000)
  then return jsonb_build_object('error','invalid-run'); end if;
 v_run_id:=p_run->>'runId';v_stars:=round((p_run->>'stars')::numeric*10)::integer;
 v_score:=(p_run->>'score')::integer;v_completed:=(p_run->>'completedAt')::bigint;
 select * into v_old from public.hku_lb_submissions where player_id=v_player.id and run_id=v_run_id;
 if found then
  if v_old.payload<>p_run then return jsonb_build_object('error','run-conflict'); end if;
  select jsonb_build_object('rank',r.rank,'playerId',r.player_id,'nickname',r.nickname,'run',r.run)
   into v_entry from public.hku_lb_ranked r where r.player_id=v_player.id;
  return jsonb_build_object('version',1,'accepted',true,'improved',false,'entry',v_entry);
 end if;
 -- Retries of the same immutable run are free; new writes are bounded per ID.
 if v_player.last_submit_at>now()-interval '1 second' then return jsonb_build_object('error','rate-limited'); end if;
 insert into public.hku_lb_submissions(player_id,run_id,payload,stars_tenths,score,completed_at)
  values(v_player.id,v_run_id,p_run,v_stars,v_score,v_completed);
 update public.hku_lb_players set last_submit_at=now() where id=v_player.id;
 select * into v_best from public.hku_lb_best where player_id=v_player.id;
 if not found or v_stars>v_best.stars_tenths
  or v_stars=v_best.stars_tenths and v_score>v_best.score then
  insert into public.hku_lb_best(player_id,run_id,stars_tenths,score,completed_at)
   values(v_player.id,v_run_id,v_stars,v_score,v_completed)
   on conflict(player_id) do update set run_id=excluded.run_id,stars_tenths=excluded.stars_tenths,score=excluded.score,completed_at=excluded.completed_at;
  v_improved:=true;
 end if;
 select jsonb_build_object('rank',r.rank,'playerId',r.player_id,'nickname',r.nickname,'run',r.run)
  into v_entry from public.hku_lb_ranked r where r.player_id=v_player.id;
 return jsonb_build_object('version',1,'accepted',true,'improved',v_improved,'entry',v_entry);
exception when invalid_text_representation or numeric_value_out_of_range then
 return jsonb_build_object('error','invalid-run');
end;
$$;

revoke all on function public.hku_lb_register_player(uuid,text,text,text) from public,anon,authenticated;
revoke all on function public.hku_lb_global(integer,integer) from public,anon,authenticated;
revoke all on function public.hku_lb_me(uuid,text) from public,anon,authenticated;
revoke all on function public.hku_lb_submit_best(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.hku_lb_register_player(uuid,text,text,text) to service_role;
grant execute on function public.hku_lb_global(integer,integer) to service_role;
grant execute on function public.hku_lb_me(uuid,text) to service_role;
grant execute on function public.hku_lb_submit_best(uuid,text,jsonb) to service_role;
