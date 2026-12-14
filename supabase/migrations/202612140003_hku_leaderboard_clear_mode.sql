-- V109: expose the saved final clear mode in public leaderboard summaries.
-- Existing snapshots, scores, ranking order and player identities are unchanged.
begin;

create or replace view public.hku_lb_ranked as
select
 rank() over (order by b.stars_tenths desc,b.score desc) as rank,
 p.id as player_id,p.nickname,b.stars_tenths,b.score,b.completed_at,b.run_id,
 s.payload - 'chapters' - 'assistedChapters' - 'skippedChapters' as run
from public.hku_lb_best b
join public.hku_lb_players p on p.id=b.player_id
join public.hku_lb_submissions s on s.player_id=b.player_id and s.run_id=b.run_id;

revoke all on public.hku_lb_ranked from public,anon,authenticated;
grant select on public.hku_lb_ranked to service_role;

commit;
