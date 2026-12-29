create table if not exists events (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  kind text not null,
  event text not null,
  ref text,
  owner boolean not null default false,
  device text,
  lang text,
  country text,
  city text,
  stage text,
  floor integer,
  target text
);

create table if not exists leads (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  agency text not null,
  name text not null,
  contact text not null,
  lang text,
  ref text,
  owner boolean not null default false,
  country text,
  city text,
  device text
);

create index if not exists events_created_at_idx on events (created_at desc);
create index if not exists leads_created_at_idx on leads (created_at desc);
