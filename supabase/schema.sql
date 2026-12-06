create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (char_length(username) between 2 and 24),
  created_at timestamptz not null default now()
);

create table if not exists public.player_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  character text not null default 'max'
    check (character in ('max', 'lily', 'shadow-ninja', 'leo', 'ryan', 'zoe', 'astro', 'melody')),
  costume text not null default '#ed4b5c'
    check (costume in ('#ed4b5c', '#f1f3fa', '#242638', '#ec78ae', '#9b70e8', '#c99a6e', '#4b8ff0', '#f18b45', '#f1ca4c', '#8a5a3b')),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  best_score integer not null default 0 check (best_score >= 0),
  total_coins integer not null default 0 check (total_coins >= 0),
  runs_played integer not null default 0 check (runs_played >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.high_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  score integer not null check (score >= 0),
  coins integer not null check (coins >= 0),
  created_at timestamptz not null default now()
);

create index if not exists high_scores_user_score_idx
  on public.high_scores (user_id, score desc);

alter table public.profiles enable row level security;
alter table public.player_settings enable row level security;
alter table public.game_progress enable row level security;
alter table public.high_scores enable row level security;

revoke all on public.profiles, public.player_settings, public.game_progress, public.high_scores
  from anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.player_settings to authenticated;
grant select on public.game_progress, public.high_scores to authenticated;

create policy "Players can read their profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Players can update their profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Players can read their settings"
  on public.player_settings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Players can save their settings"
  on public.player_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Players can update their settings"
  on public.player_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Players can read their progress"
  on public.game_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Players can read their high scores"
  on public.high_scores for select to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.handle_new_player()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), 'Player')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_player();

create or replace function public.save_game_run(
  p_score integer,
  p_coins integer,
  p_character text,
  p_costume text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  player_id uuid := (select auth.uid());
begin
  if player_id is null then
    raise exception 'Authentication required';
  end if;
  if p_score < 0 or p_coins < 0 then
    raise exception 'Score and coins must be non-negative';
  end if;
  if p_character not in ('max', 'lily', 'shadow-ninja', 'leo', 'ryan', 'zoe', 'astro', 'melody') then
    raise exception 'Invalid character';
  end if;
  if p_costume not in ('#ed4b5c', '#f1f3fa', '#242638', '#ec78ae', '#9b70e8', '#c99a6e', '#4b8ff0', '#f18b45', '#f1ca4c', '#8a5a3b') then
    raise exception 'Invalid costume';
  end if;

  insert into public.player_settings (user_id, character, costume, updated_at)
  values (player_id, p_character, p_costume, now())
  on conflict (user_id) do update
    set character = excluded.character,
        costume = excluded.costume,
        updated_at = excluded.updated_at;

  insert into public.game_progress as existing_progress
    (user_id, best_score, total_coins, runs_played, updated_at)
  values (player_id, p_score, p_coins, 1, now())
  on conflict (user_id) do update
    set best_score = greatest(existing_progress.best_score, excluded.best_score),
        total_coins = existing_progress.total_coins + excluded.total_coins,
        runs_played = existing_progress.runs_played + 1,
        updated_at = excluded.updated_at;

  insert into public.high_scores (user_id, score, coins)
  values (player_id, p_score, p_coins);
end;
$$;

revoke all on function public.save_game_run(integer, integer, text, text) from public;
grant execute on function public.save_game_run(integer, integer, text, text) to authenticated;
