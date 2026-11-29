alter table match_players alter column user_id drop not null;
alter table match_players add column if not exists is_bot boolean not null default false;
alter table match_players add column if not exists slot int;

create or replace function settle_bot_match(p_match uuid, p_winner int)
returns void language plpgsql security definer as $$
begin
  update matches set status = 'done', winner_team = p_winner, ended_at = now() where id = p_match;
end $$;
