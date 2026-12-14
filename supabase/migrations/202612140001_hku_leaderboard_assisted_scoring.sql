-- V10.7: assisted clears rank after a 60% chapter score / three-star cap.
-- A normal Hell Boss clear is5/100; the complete run gains +1star / +10points.
-- Apply after the original schema and Hell bonus migration. No identities or
-- submissions are deleted. This file is safe to run again.
begin;

-- Private shared validator/canonicalizer. Legacy mode is used only to upgrade
-- previously accepted Hell submissions inside this migration, never for writes.
create or replace function public.hku_lb_canonical_run_v107(p_run jsonb,p_allow_legacy boolean default false)
returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
 v_chapter text;v_field text;v_grade jsonb;v_grades jsonb:='{}'::jsonb;
 v_assisted jsonb:='[]'::jsonb;v_mode text;v_kind text;v_pair boolean;
 v_stars integer;v_score integer;v_base_stars integer;v_base_score integer;
 v_target_stars integer;v_target_score integer;v_hell boolean;
 v_sum_stars integer:=0;v_sum_score integer:=0;
 v_old_sum_stars integer:=0;v_old_sum_score integer:=0;
 v_expected_stars numeric;v_expected_score integer;v_old_stars numeric;v_old_score integer;
begin
 if jsonb_typeof(p_run) is distinct from 'object'
  or not(p_run ?& array['runId','studentId','skillId','routeId','bossDifficulty','stars','score','completedAt','gameVersion','chapters','kind','assistedChapters','skippedChapters']) then return null; end if;
 foreach v_field in array array['runId','studentId','routeId','bossDifficulty','gameVersion','kind'] loop
  if jsonb_typeof(p_run->v_field) is distinct from 'string' then return null; end if;
 end loop;
 if p_run->>'kind' not in ('standard','assisted')
  or jsonb_typeof(p_run->'assistedChapters') is distinct from 'array'
  or p_run->'skippedChapters' is distinct from '[]'::jsonb
  or jsonb_typeof(p_run->'chapters') is distinct from 'object' then return null; end if;
 if p_run->>'runId' !~ '^[A-Za-z0-9][A-Za-z0-9:_.-]{0,159}$'
  or p_run->>'studentId' !~ '^(M01|F01|M02|F02|U0[1-9]|U10)$'
  or not(p_run->'skillId'='null'::jsonb or jsonb_typeof(p_run->'skillId')='string' and p_run->>'skillId' in ('shield','laser','slow','pulse','aegis','supernova','ant','cannon'))
  or p_run->>'routeId' not in ('admiralty','hku')
  or p_run->>'bossDifficulty' not in ('standard','hell')
  or p_run->>'gameVersion' !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$' then return null; end if;
 if (select count(*) from jsonb_object_keys(p_run->'chapters'))<>5 then return null; end if;
 v_hell:=p_run->>'bossDifficulty'='hell';
 foreach v_chapter in array array['alarm','metro','runner','classroom','boss'] loop
  v_grade:=p_run->'chapters'->v_chapter;
  if jsonb_typeof(v_grade) is distinct from 'object' or not(v_grade ?& array['stars','score','mode'])
   or jsonb_typeof(v_grade->'mode') is distinct from 'string'
   or v_grade->>'mode' not in ('standard','assisted')
   or jsonb_typeof(v_grade->'stars') is distinct from 'number'
   or jsonb_typeof(v_grade->'score') is distinct from 'number' then return null; end if;
  if (v_grade->>'stars')::numeric not between 1 and 5
   or (v_grade->>'score')::numeric not between 0 and 100
   or (v_grade->>'stars')::numeric<>trunc((v_grade->>'stars')::numeric)
   or (v_grade->>'score')::numeric<>trunc((v_grade->>'score')::numeric) then return null; end if;
  v_stars:=(v_grade->>'stars')::integer;v_score:=(v_grade->>'score')::integer;v_mode:=v_grade->>'mode';
  v_old_sum_stars:=v_old_sum_stars+v_stars;v_old_sum_score:=v_old_sum_score+v_score;
  v_pair:=v_grade ? 'baseStars' or v_grade ? 'baseScore';
  if v_pair then
   if not(v_grade ?& array['baseStars','baseScore'])
    or jsonb_typeof(v_grade->'baseStars') is distinct from 'number'
    or jsonb_typeof(v_grade->'baseScore') is distinct from 'number' then return null; end if;
   if (v_grade->>'baseStars')::numeric not between 1 and 5
    or (v_grade->>'baseScore')::numeric not between 0 and 100
    or (v_grade->>'baseStars')::numeric<>trunc((v_grade->>'baseStars')::numeric)
    or (v_grade->>'baseScore')::numeric<>trunc((v_grade->>'baseScore')::numeric) then return null; end if;
   v_base_stars:=(v_grade->>'baseStars')::integer;v_base_score:=(v_grade->>'baseScore')::integer;
  else
   v_base_stars:=v_stars;v_base_score:=v_score;
  end if;
  if v_grade ? 'assisted' and v_grade->'assisted' is distinct from to_jsonb(v_mode='assisted') then return null; end if;
  if v_mode='assisted' then
   if not v_pair or v_hell and v_chapter='boss' then return null; end if;
   v_target_score:=round(v_base_score::numeric*0.6);
   v_target_stars:=least(3,v_base_stars,case when v_target_score>=90 then 5 when v_target_score>=75 then 4 when v_target_score>=55 then 3 when v_target_score>=35 then 2 else 1 end);
   v_assisted:=v_assisted||jsonb_build_array(v_chapter);
  elsif v_hell and v_chapter='boss' then
   v_target_stars:=5;v_target_score:=100;
  else
   v_target_stars:=v_base_stars;v_target_score:=v_base_score;
  end if;
  if (v_stars<>v_target_stars or v_score<>v_target_score)
   and not(p_allow_legacy and v_hell and v_chapter='boss' and v_mode='standard' and not v_pair) then return null; end if;
  v_grade:=jsonb_build_object('stars',v_target_stars,'score',v_target_score,'mode',v_mode)
   ||case when v_pair or v_mode='assisted' or v_hell and v_chapter='boss' then jsonb_build_object('baseStars',v_base_stars,'baseScore',v_base_score) else '{}'::jsonb end;
  v_grades:=v_grades||jsonb_build_object(v_chapter,v_grade);
  v_sum_stars:=v_sum_stars+v_target_stars;v_sum_score:=v_sum_score+v_target_score;
 end loop;
 v_kind:=case when jsonb_array_length(v_assisted)>0 then 'assisted' else 'standard' end;
 if p_run->>'kind'<>v_kind
  or jsonb_array_length(p_run->'assistedChapters')<>jsonb_array_length(v_assisted)
  or not(((p_run->'assistedChapters') @> v_assisted) and (v_assisted @> (p_run->'assistedChapters'))) then return null; end if;
 v_expected_stars:=round(v_sum_stars::numeric/5,1);v_expected_score:=round(v_sum_score::numeric/5);
 if v_hell then v_expected_stars:=least(5,v_expected_stars+1);v_expected_score:=least(100,v_expected_score+10);end if;
 if jsonb_typeof(p_run->'stars') is distinct from 'number'
  or jsonb_typeof(p_run->'score') is distinct from 'number'
  or jsonb_typeof(p_run->'completedAt') is distinct from 'number' then return null; end if;
 if (p_run->>'stars')::numeric not between 1 and 5
  or (p_run->>'score')::numeric not between 0 and 100
  or (p_run->>'score')::numeric<>trunc((p_run->>'score')::numeric)
  or (p_run->>'completedAt')::numeric<>trunc((p_run->>'completedAt')::numeric)
  or (p_run->>'completedAt')::numeric not between 0 and 8640000000000000 then return null; end if;
 if (p_run->>'stars')::numeric<>v_expected_stars or (p_run->>'score')::numeric<>v_expected_score then
  v_old_stars:=round(v_old_sum_stars::numeric/5,1);v_old_score:=round(v_old_sum_score::numeric/5);
  if not(p_allow_legacy and v_hell and v_kind='standard' and (
   (p_run->>'stars')::numeric=v_old_stars and (p_run->>'score')::numeric=v_old_score
   or (p_run->>'stars')::numeric=least(5,v_old_stars+0.3) and (p_run->>'score')::numeric=least(100,v_old_score+6))) then return null; end if;
 end if;
 return p_run||jsonb_build_object('stars',v_expected_stars,'score',v_expected_score,'chapters',v_grades,'kind',v_kind,'assistedChapters',v_assisted,'skippedChapters','[]'::jsonb);
exception when invalid_text_representation or numeric_value_out_of_range then return null;
end;
$$;
revoke all on function public.hku_lb_canonical_run_v107(jsonb,boolean) from public,anon,authenticated;
grant execute on function public.hku_lb_canonical_run_v107(jsonb,boolean) to service_role;

-- Upgrade only previously valid accepted Hell snapshots. Invalid/malformed
-- historical rows remain untouched; migration never invents another run/identity.
do $$
declare v_row record;v_canonical jsonb;
begin
 for v_row in select player_id,run_id,payload from public.hku_lb_submissions where payload->>'bossDifficulty'='hell' loop
  v_canonical:=public.hku_lb_canonical_run_v107(v_row.payload,true);
  if v_canonical is not null and v_canonical is distinct from v_row.payload then
   update public.hku_lb_submissions set payload=v_canonical,stars_tenths=round((v_canonical->>'stars')::numeric*10)::integer,score=(v_canonical->>'score')::integer
    where player_id=v_row.player_id and run_id=v_row.run_id;
  end if;
 end loop;
end;
$$;

-- Re-select each existing identity's best after the score upgrade. This does not
-- drop a card or reset any player; equal scores prefer the original clear time.
insert into public.hku_lb_best(player_id,run_id,stars_tenths,score,completed_at)
 select distinct on (player_id) player_id,run_id,stars_tenths,score,completed_at
 from public.hku_lb_submissions order by player_id,stars_tenths desc,score desc,completed_at,run_id
 on conflict(player_id) do update set run_id=excluded.run_id,stars_tenths=excluded.stars_tenths,score=excluded.score,completed_at=excluded.completed_at;

create or replace function public.hku_lb_submit_best(p_device_id uuid,p_secret_hash text,p_run jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
 v_player public.hku_lb_players%rowtype;v_old public.hku_lb_submissions%rowtype;v_best public.hku_lb_best%rowtype;
 v_run jsonb;v_run_id text;v_stars integer;v_score integer;v_completed bigint;v_improved boolean:=false;v_entry jsonb;
begin
 if p_secret_hash is null or p_secret_hash !~ '^[0-9a-f]{64}$' then return jsonb_build_object('error','invalid-device'); end if;
 select * into v_player from public.hku_lb_players where device_id=p_device_id for update;
 if not found or v_player.secret_hash<>p_secret_hash then return jsonb_build_object('error','invalid-device'); end if;
 v_run:=public.hku_lb_canonical_run_v107(p_run,false);
 if v_run is null or (v_run->>'completedAt')::numeric>extract(epoch from now())*1000+300000 then return jsonb_build_object('error','invalid-run'); end if;
 v_run_id:=v_run->>'runId';v_stars:=round((v_run->>'stars')::numeric*10)::integer;v_score:=(v_run->>'score')::integer;v_completed:=(v_run->>'completedAt')::bigint;
 select * into v_old from public.hku_lb_submissions where player_id=v_player.id and run_id=v_run_id;
 if found then
  if v_old.payload<>v_run then return jsonb_build_object('error','run-conflict'); end if;
  select jsonb_build_object('rank',r.rank,'playerId',r.player_id,'nickname',r.nickname,'run',r.run) into v_entry from public.hku_lb_ranked r where r.player_id=v_player.id;
  return jsonb_build_object('version',1,'accepted',true,'improved',false,'entry',v_entry);
 end if;
 if v_player.last_submit_at>now()-interval '1 second' then return jsonb_build_object('error','rate-limited'); end if;
 insert into public.hku_lb_submissions(player_id,run_id,payload,stars_tenths,score,completed_at) values(v_player.id,v_run_id,v_run,v_stars,v_score,v_completed);
 update public.hku_lb_players set last_submit_at=now() where id=v_player.id;
 select * into v_best from public.hku_lb_best where player_id=v_player.id;
 if not found or v_stars>v_best.stars_tenths or v_stars=v_best.stars_tenths and v_score>v_best.score then
  insert into public.hku_lb_best(player_id,run_id,stars_tenths,score,completed_at) values(v_player.id,v_run_id,v_stars,v_score,v_completed)
   on conflict(player_id) do update set run_id=excluded.run_id,stars_tenths=excluded.stars_tenths,score=excluded.score,completed_at=excluded.completed_at;
  v_improved:=true;
 end if;
 select jsonb_build_object('rank',r.rank,'playerId',r.player_id,'nickname',r.nickname,'run',r.run) into v_entry from public.hku_lb_ranked r where r.player_id=v_player.id;
 return jsonb_build_object('version',1,'accepted',true,'improved',v_improved,'entry',v_entry);
exception when invalid_text_representation or numeric_value_out_of_range then return jsonb_build_object('error','invalid-run');
end;
$$;
revoke all on function public.hku_lb_submit_best(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.hku_lb_submit_best(uuid,text,jsonb) to service_role;
commit;
