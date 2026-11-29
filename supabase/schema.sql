-- BriefCast pilot schema. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 140),
  agenda text not null default '',
  objectives text not null default '',
  participants text not null default '',
  consent_confirmed_at timestamptz,
  scheduled_at timestamptz,
  status text not null default 'uploaded' check (status in ('uploaded','processing','processed','failed')),
  audio_path text not null,
  transcript text,
  summary text,
  decisions jsonb not null default '[]'::jsonb,
  actions jsonb not null default '[]'::jsonb,
  key_points jsonb not null default '[]'::jsonb,
  processing_error text,
  processed_at timestamptz,
  reviewed_at timestamptz,
  share_token text unique,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.meetings add column if not exists agenda text not null default '';
alter table public.meetings add column if not exists objectives text not null default '';
alter table public.meetings add column if not exists participants text not null default '';
alter table public.meetings add column if not exists consent_confirmed_at timestamptz;
alter table public.meetings add column if not exists scheduled_at timestamptz;
alter table public.meetings add column if not exists processing_error text;
alter table public.meetings add column if not exists processed_at timestamptz;
alter table public.meetings add column if not exists reviewed_at timestamptz;
alter table public.meetings add column if not exists share_token text unique;
alter table public.meetings add column if not exists reviewed_by uuid references auth.users(id) on delete set null;
create index if not exists meetings_user_created_idx on public.meetings(user_id, created_at desc);
create index if not exists meetings_user_status_idx on public.meetings(user_id, status);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists meetings_set_updated_at on public.meetings;
create trigger meetings_set_updated_at before update on public.meetings for each row execute function public.set_updated_at();

alter table public.meetings enable row level security;
drop policy if exists "Users read own meetings" on public.meetings;
create policy "Users read own meetings" on public.meetings for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users insert own meetings" on public.meetings;
create policy "Users insert own meetings" on public.meetings for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users update own meetings" on public.meetings;
create policy "Users update own meetings" on public.meetings for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete own meetings" on public.meetings;
create policy "Users delete own meetings" on public.meetings for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.meeting_deliveries (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  channel text not null check (channel in ('email','whatsapp','teams','slack')),
  recipient text not null,
  provider text not null,
  provider_message_id text,
  status text not null default 'sent',
  created_at timestamptz not null default now()
);
create index if not exists meeting_deliveries_user_created_idx on public.meeting_deliveries(user_id, created_at desc);
alter table public.meeting_deliveries enable row level security;
drop policy if exists "Users read own deliveries" on public.meeting_deliveries;
create policy "Users read own deliveries" on public.meeting_deliveries for select to authenticated using (auth.uid() = user_id);

-- Private audio bucket. Service-role uploads are performed only after server-side ownership checks.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('meeting-audio','meeting-audio',false,26214400,array['audio/mpeg','audio/mp3','audio/mp4','audio/wav','audio/x-wav','audio/webm','audio/ogg','audio/aac','audio/flac','video/mp4','video/webm'])
on conflict (id) do update set public=false, file_size_limit=26214400;
drop policy if exists "Users upload own meeting audio" on storage.objects;
create policy "Users upload own meeting audio" on storage.objects for insert to authenticated with check (bucket_id='meeting-audio' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users read own meeting audio" on storage.objects;
create policy "Users read own meeting audio" on storage.objects for select to authenticated using (bucket_id='meeting-audio' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users delete own meeting audio" on storage.objects;
create policy "Users delete own meeting audio" on storage.objects for delete to authenticated using (bucket_id='meeting-audio' and (storage.foldername(name))[1]=auth.uid()::text);

