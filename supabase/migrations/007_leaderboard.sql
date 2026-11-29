create or replace view leaderboard as
select p.id, p.username, p.mmr, p.stars,
       row_number() over (order by p.mmr desc, p.stars desc) as rank
from profiles p
order by p.mmr desc, p.stars desc
limit 100;

grant select on leaderboard to anon, authenticated;
