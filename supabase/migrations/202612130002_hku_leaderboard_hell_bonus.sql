-- V8.7: complete Hell clears receive +0.3 stars and +6 points, capped at5/100.
-- Apply after the original leaderboard schema; no live database is changed by this file.
create or replace function public.hku_lb_submit_best(p_device_id uuid,p_secret_hash text,p_run jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
 v_player public.hku_lb_players%rowtype;
 v_old public.hku_lb_submissions%rowtype;
 v_best public.hku_lb_best%rowtype;
 v_run_id text; v_stars integer; v_score integer; v_completed bigint;
 v_grade jsonb; v_sum_stars integer:=0; v_sum_score integer:=0; v_chapter text;
 v_expected_stars numeric; v_expected_score integer;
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
 -- Match calculateRunRating in src/game/run-rating-v87.ts.
 v_expected_stars:=round(v_sum_stars::numeric/5,1);
 v_expected_score:=round(v_sum_score::numeric/5);
 if p_run->>'bossDifficulty'='hell' then
  v_expected_stars:=least(5,v_expected_stars+0.3);
  v_expected_score:=least(100,v_expected_score+6);
 end if;
 if jsonb_typeof(p_run->'stars')<>'number' or jsonb_typeof(p_run->'score')<>'number'
  or jsonb_typeof(p_run->'completedAt')<>'number'
  or (p_run->>'stars')::numeric<>v_expected_stars
  or (p_run->>'score')::numeric<>v_expected_score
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

revoke all on function public.hku_lb_submit_best(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.hku_lb_submit_best(uuid,text,jsonb) to service_role;
