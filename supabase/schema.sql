-- ソフトテニス スコアノート／選手ノート  Supabase 用の表（たたき台・版2）
-- 使い方：Supabase の SQL Editor に貼りつけて実行する。くわしい意味は docs/schema.md。
-- ※ 本番の前に、テスト用のプロジェクトで動作と権限を必ず確かめること。

create extension if not exists pgcrypto;

-- 役割（4段階）
do $$ begin
  create type member_role as enum ('op_admin','op_staff','team_admin','viewer');
exception when duplicate_object then null; end $$;

-- チーム（契約単位）
create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan text not null default 'free',
  created_at timestamptz not null default now()
);

-- メンバー（ログインする人）
create table if not exists members (
  team_id uuid not null references teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role member_role not null,
  player_id uuid,                       -- 閲覧者（選手本人・保護者）が見られる選手
  created_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

-- 選手名簿（選手ノート）
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  name text not null,
  team_name text,                       -- 所属（学校・クラブ）
  grade text, hand text, pos text,      -- 学年・利き手・ポジション
  kind text,                            -- 自分・チームメイト・ライバル
  ratings jsonb not null default '{}',  -- 心技体知の評価
  weak text, plan text,                 -- 弱点・課題／対策・テーマ
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists players_team on players(team_id);

-- 試合（スコアノートの試合データをまるごと doc に入れる）
create table if not exists matches (
  id text primary key,                  -- 版2からは UUID。版1の古い試合は m… のまま
  team_id uuid not null references teams(id) on delete cascade,
  played_on date,                       -- 試合日
  event text,
  result text,                          -- me / opp / draw / 空（途中）
  points_count int not null default 0,
  schema_v int not null default 2,
  doc jsonb not null,                   -- 試合データ全体（docs/schema.md の「試合データ」）
  created_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists matches_team_day on matches(team_id, played_on);

-- 試合に出た選手（選手ごとに試合をさがす）
create table if not exists match_players (
  match_id text not null references matches(id) on delete cascade,
  team_id uuid not null,
  player_id uuid not null,
  side text not null check (side in ('me','opp')),
  slot int not null,
  pos text,
  primary key (match_id, side, slot)
);
create index if not exists match_players_player on match_players(player_id);

-- 対戦ログ・振り返り（選手ノート）
create table if not exists scout_logs (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  match_id text references matches(id) on delete set null,
  played_on date, event text, score text, res text,
  tried text, eff text, act text,       -- 試した対策（Do）・効果（Check）・次への改善（Act）
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 試合データを保存したら、検索用の欄と match_players を自動で更新する
-- match_players は試合の行のあとに入れたいので、AFTER と BEFORE に分ける
create or replace function sync_match_cols() returns trigger language plpgsql as $$
begin
  new.played_on := coalesce((new.doc->>'day')::date, new.played_on);
  new.event := new.doc->>'evt';
  new.points_count := coalesce(jsonb_array_length(new.doc->'points'),0);
  new.schema_v := coalesce((new.doc->>'sv')::int, new.schema_v);
  new.updated_at := now();
  return new;
end $$;
create or replace function sync_match_players() returns trigger language plpgsql as $$
begin
  delete from match_players where match_id = new.id;
  insert into match_players(match_id, team_id, player_id, side, slot, pos)
    select new.id, new.team_id, (e.v->>'id')::uuid, s.side, (e.ord-1)::int, e.v->>'pos'
    from (values ('me','pl'),('opp','op')) as s(side,key)
    cross join lateral jsonb_array_elements(new.doc->s.key) with ordinality as e(v, ord)
    where e.v->>'id' ~ '^[0-9a-f-]{36}$';
  return null;
end $$;
drop trigger if exists matches_cols on matches;
create trigger matches_cols before insert or update on matches for each row execute function sync_match_cols();
drop trigger if exists matches_players on matches;
create trigger matches_players after insert or update on matches for each row execute function sync_match_players();

-- ===== 権限（行単位のアクセス制御） =====
create or replace function my_role(t uuid) returns member_role language sql stable security definer as $$
  select role from members where team_id = t and user_id = auth.uid()
  union all select 'op_admin'::member_role from members where user_id = auth.uid() and role = 'op_admin'
  limit 1
$$;
create or replace function my_player(t uuid) returns uuid language sql stable security definer as $$
  select player_id from members where team_id = t and user_id = auth.uid() limit 1
$$;

alter table teams enable row level security;
alter table members enable row level security;
alter table players enable row level security;
alter table matches enable row level security;
alter table match_players enable row level security;
alter table scout_logs enable row level security;

-- チーム：メンバーなら見られる
create policy teams_read on teams for select using (my_role(id) is not null);
-- メンバー：顧客管理者以上が管理
create policy members_read on members for select using (my_role(team_id) is not null);
create policy members_write on members for all using (my_role(team_id) in ('op_admin','team_admin')) with check (my_role(team_id) in ('op_admin','team_admin'));

-- 選手：閲覧者は結びついた選手だけ。ライバルの評価・対策は顧客管理者以上だけ
create policy players_read on players for select using (
  my_role(team_id) in ('op_admin','op_staff','team_admin')
  or (my_role(team_id) = 'viewer' and id = my_player(team_id) and coalesce(kind,'') <> 'ライバル'));
create policy players_write on players for all using (my_role(team_id) in ('op_admin','op_staff','team_admin')) with check (my_role(team_id) in ('op_admin','op_staff','team_admin'));

-- 試合：閲覧者は、結びついた選手が出た試合だけ
create policy matches_read on matches for select using (
  deleted_at is null and (
    my_role(team_id) in ('op_admin','op_staff','team_admin')
    or (my_role(team_id) = 'viewer' and exists (select 1 from match_players mp where mp.match_id = matches.id and mp.player_id = my_player(matches.team_id)))));
create policy matches_write on matches for all using (my_role(team_id) in ('op_admin','op_staff','team_admin')) with check (my_role(team_id) in ('op_admin','op_staff','team_admin'));

create policy match_players_read on match_players for select using (my_role(team_id) is not null);

-- 対戦ログ：顧客管理者以上
create policy scout_rw on scout_logs for all using (my_role(team_id) in ('op_admin','op_staff','team_admin')) with check (my_role(team_id) in ('op_admin','op_staff','team_admin'));

-- ===== 課金・PDCA のための集計（月ごと） =====
create or replace view usage_monthly with (security_invoker = true) as
  with m as (
    select id, team_id, points_count,
           date_trunc('month', coalesce(played_on, updated_at::date))::date as month
    from matches where deleted_at is null)
  select m.team_id, m.month,
         count(distinct m.id) as matches,
         (select coalesce(sum(points_count),0) from m m2 where m2.team_id = m.team_id and m2.month = m.month) as points,
         count(distinct mp.player_id) as players
  from m left join match_players mp on mp.match_id = m.id
  group by m.team_id, m.month;
