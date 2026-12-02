alter table startups add column if not exists founder text not null default 'Founder' check (char_length(founder) <= 100);
