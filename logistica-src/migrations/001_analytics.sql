create table if not exists events (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  kind text not null,
  event_name text not null,
  session_id text not null,
  ref text,
  is_owner boolean not null default false,
  country text,
  city text,
  ip text,
  device text,
  lang text,
  stage text,
  path text,
  detail text
);

create index if not exists events_created_at_idx on events (created_at desc);
create index if not exists events_owner_idx on events (is_owner, kind);
create index if not exists events_session_idx on events (session_id);

create table if not exists leads (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  agency text not null,
  name text not null,
  contact text not null,
  volume text not null,
  ref text,
  is_owner boolean not null default false,
  country text,
  city text,
  device text,
  lang text
);

create index if not exists leads_created_at_idx on leads (created_at desc);
