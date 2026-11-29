create or replace function grant_reward(p_user uuid, p_win boolean, p_mvp boolean)
returns void language plpgsql security definer as $$
declare v_coin int; v_star int;
begin
  v_coin := case when p_win then 120 else 40 end;
  if p_mvp then v_coin := v_coin + 60; end if;
  v_star := case when p_win then 1 else 0 end;

  update profiles
     set coins = coins + v_coin,
         stars = greatest(0, stars + v_star),
         mmr = mmr + case when p_win then 12 else -8 end
   where id = p_user;

  insert into ledger (user_id, currency, delta, reason)
  values (p_user, 'coin', v_coin, 'match_end');
end $$;
