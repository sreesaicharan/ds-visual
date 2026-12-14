-- 0001_auth_and_sync.sql — accounts + per-user sync state (PostgreSQL 13+)
--
-- Apply against the DATABASE_URL database, e.g.:
--   psql "$DATABASE_URL" -f lib/db/migrations/0001_auth_and_sync.sql
-- or paste into your provider's SQL console (Neon/Supabase/Render/...).
-- Mirrors lib/db/src/schema/auth.ts exactly; keep them in sync.

create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  email_verified boolean not null default false,
  password_hash text,
  name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists users_email_idx on users (email);

create table if not exists oauth_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  provider text not null,
  provider_user_id text not null,
  constraint oauth_accounts_provider_provider_user_id_key unique (provider, provider_user_id)
);
create index if not exists oauth_accounts_user_id_idx on oauth_accounts (user_id);

create table if not exists refresh_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  family_id uuid not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  replaced_at timestamptz,
  created_at timestamptz not null default now(),
  user_agent text
);
create index if not exists refresh_tokens_user_id_idx on refresh_tokens (user_id);
create index if not exists refresh_tokens_family_id_idx on refresh_tokens (family_id);

create table if not exists email_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  type text not null check (type in ('verify', 'reset')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz
);
create index if not exists email_tokens_user_id_idx on email_tokens (user_id);

create table if not exists user_stats (
  user_id uuid primary key references users (id) on delete cascade,
  xp integer not null default 0,
  streak integer not null default 0,
  solved integer not null default 0,
  last_active_date timestamptz
);

create table if not exists user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  client_id text not null,
  title text,
  data jsonb,
  updated_at timestamptz not null default now(),
  constraint user_sessions_user_id_client_id_key unique (user_id, client_id)
);
