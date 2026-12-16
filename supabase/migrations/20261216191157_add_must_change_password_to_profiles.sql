alter table public.profiles
  add column if not exists must_change_password boolean not null default true;

grant update (display_name, avatar_path, must_change_password) on public.profiles to authenticated;
