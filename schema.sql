-- Run this once in Supabase: SQL Editor > New query > Run
create table startups (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 60),
  sector text not null check (char_length(sector) <= 30),
  stage text not null check (char_length(stage) <= 20),
  region text not null check (char_length(region) <= 30),
  blurb text not null check (char_length(blurb) <= 200),
  raising text not null check (char_length(raising) <= 12),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create table intros (
  id bigint generated always as identity primary key,
  startup text not null check (char_length(startup) <= 60),
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 200),
  message text not null check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);
alter table startups enable row level security;
alter table intros enable row level security;
-- Visitors can only read approved listings, and can only submit unapproved ones.
create policy "read approved" on startups for select using (approved);
create policy "submit listing" on startups for insert with check (approved = false);
-- Visitors can send intro requests but never read them. You read them in the dashboard.
create policy "send intro" on intros for insert with check (true);
