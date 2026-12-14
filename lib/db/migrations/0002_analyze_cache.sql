-- 0002_analyze_cache.sql — persistent analyze-response cache (PostgreSQL)
-- Apply after 0001: psql "$DATABASE_URL" -f lib/db/migrations/0002_analyze_cache.sql

create table if not exists analyze_cache (
  key text primary key,
  result jsonb not null,
  model text not null,
  created_at timestamptz not null default now()
);
create index if not exists analyze_cache_created_at_idx on analyze_cache (created_at);
