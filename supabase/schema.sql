create type public.app_role as enum ('pending', 'admin', 'academic', 'helper');
create type public.case_status as enum (
  'pending_validation',
  'approved',
  'changes_requested'
);
create type public.response_status as enum ('pending_review', 'reviewed');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 80),
  avatar_path text,
  role public.app_role not null default 'pending',
  must_change_password boolean not null default true
);

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 5 and 120),
  category text not null,
  context text not null check (char_length(trim(context)) between 30 and 1600),
  questions text[] not null check (cardinality(questions) > 0),
  status public.case_status not null default 'pending_validation',
  created_by uuid not null references public.profiles (id),
  validation_note text,
  validated_by uuid references public.profiles (id),
  validated_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.responses (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete cascade,
  submitted_by uuid not null references public.profiles (id),
  answers text[] not null check (cardinality(answers) > 0),
  status public.response_status not null default 'pending_review',
  created_at timestamptz not null default now(),
  unique (case_id, submitted_by)
);

create index cases_status_created_at_idx on public.cases (status, created_at desc);
create index responses_created_at_idx on public.responses (created_at desc);

create function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role from public.profiles where id = auth.uid();
$$;

create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      split_part(coalesce(new.email, 'Usuario'), '@', 1)
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.cases enable row level security;
alter table public.responses enable row level security;

create policy "Profiles are visible to signed-in workspace users"
  on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or public.current_app_role() in ('admin', 'academic', 'helper')
  );

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Workspace users can read cases"
  on public.cases for select to authenticated
  using (public.current_app_role() in ('admin', 'academic', 'helper'));

create policy "Workspace users can create pending cases"
  on public.cases for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.current_app_role() in ('admin', 'academic', 'helper')
    and status = 'pending_validation'
    and char_length(trim(title)) between 5 and 120
    and nullif(trim(category), '') is not null
    and char_length(trim(context)) between 30 and 1600
    and cardinality(questions) > 0
    and not exists (
      select 1
      from unnest(questions) as question(value)
      where nullif(trim(question.value), '') is null
    )
    and validation_note is null
    and validated_by is null
    and validated_at is null
  );

create policy "Authors and admins can edit unresolved cases"
  on public.cases for update to authenticated
  using (
    status in ('pending_validation', 'changes_requested')
    and (
      public.current_app_role() = 'admin'
      or (
        created_by = auth.uid()
        and public.current_app_role() in ('academic', 'helper')
      )
    )
  )
  with check (
    status = 'pending_validation'
    and validation_note is null
    and validated_by is null
    and validated_at is null
    and (
      public.current_app_role() = 'admin'
      or (
        created_by = auth.uid()
        and public.current_app_role() in ('academic', 'helper')
      )
    )
  );

create policy "Only admins can delete cases"
  on public.cases for delete to authenticated
  using (public.current_app_role() = 'admin');

create function public.review_case(
  p_case_id uuid,
  p_status public.case_status,
  p_note text default ''
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null
    or (
      public.current_app_role() is distinct from 'academic'
      and public.current_app_role() is distinct from 'admin'
    )
  then
    raise exception 'Solo un académico o administrador puede validar casos.';
  end if;

  if p_status is null or p_status not in ('approved', 'changes_requested') then
    raise exception 'El estado de validación no es válido.';
  end if;

  if p_status = 'changes_requested' and nullif(trim(p_note), '') is null then
    raise exception 'Debes explicar los cambios solicitados.';
  end if;
  if length(trim(coalesce(p_note, ''))) > 1000 then
    raise exception 'La observación no puede superar los 1000 caracteres.';
  end if;

  update public.cases
  set
    status = p_status,
    validation_note = case when p_status = 'changes_requested' then trim(p_note) else null end,
    validated_by = auth.uid(),
    validated_at = now()
  where id = p_case_id
    and (
      public.current_app_role() = 'admin'
      or created_by <> auth.uid()
    )
    and status = 'pending_validation';

  if not found then
    raise exception 'El caso ya no está pendiente o no puedes validarlo.';
  end if;
end;
$$;

create function public.resubmit_case(
  p_case_id uuid,
  p_title text,
  p_category text,
  p_context text,
  p_questions text[]
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null
    or public.current_app_role() is null
    or public.current_app_role() not in ('admin', 'academic', 'helper')
  then
    raise exception 'No tienes permiso para editar casos.';
  end if;

  if char_length(trim(p_title)) not between 5 and 120
    or nullif(trim(p_category), '') is null
    or char_length(trim(p_context)) not between 30 and 1600
    or p_questions is null
    or cardinality(p_questions) = 0
    or exists (
      select 1
      from unnest(p_questions) as question(value)
      where nullif(trim(question.value), '') is null
    )
  then
    raise exception 'Los datos del caso no son válidos.';
  end if;

  update public.cases
  set
    title = trim(p_title),
    category = trim(p_category),
    context = trim(p_context),
    questions = p_questions,
    status = 'pending_validation',
    validation_note = null,
    validated_by = null,
    validated_at = null
  where id = p_case_id
    and status in ('pending_validation', 'changes_requested')
    and (
      public.current_app_role() = 'admin'
      or created_by = auth.uid()
    );

  if not found then
    raise exception 'El caso ya no está disponible para editarlo.';
  end if;
end;
$$;

create policy "Users can read permitted responses"
  on public.responses for select to authenticated
  using (
    public.current_app_role() in ('helper', 'academic', 'admin')
    and (
      submitted_by = auth.uid()
      or public.current_app_role() in ('academic', 'admin')
    )
  );

create policy "Helpers can answer approved cases once"
  on public.responses for insert to authenticated
  with check (
    submitted_by = auth.uid()
    and public.current_app_role() = 'helper'
    and status = 'pending_review'
    and exists (
      select 1
      from public.cases
      where cases.id = case_id
        and cases.status = 'approved'
        and cases.created_by <> auth.uid()
        and cardinality(cases.questions) = cardinality(answers)
    )
    and not exists (
      select 1
      from unnest(answers) as answer(value)
      where char_length(trim(answer.value)) < 10
        or char_length(answer.value) > 5000
    )
  );

revoke all on function public.current_app_role() from public, anon;
revoke all on function public.review_case(uuid, public.case_status, text) from public, anon;
revoke all on function public.resubmit_case(uuid, text, text, text, text[]) from public, anon;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.review_case(uuid, public.case_status, text) to authenticated;
grant execute on function public.resubmit_case(uuid, text, text, text, text[]) to authenticated;

revoke insert, update, delete on public.profiles from anon, authenticated;
revoke insert, update, delete on public.responses from anon, authenticated;
revoke insert, update, delete on public.cases from anon, authenticated;
grant select on public.profiles, public.cases, public.responses to authenticated;
grant update (display_name, avatar_path, must_change_password) on public.profiles to authenticated;
grant insert on public.cases to authenticated;
grant delete on public.cases to authenticated;
grant insert (case_id, submitted_by, answers) on public.responses to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

grant select, insert, update, delete on storage.objects to authenticated;

create policy "Users can read their own avatar"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and name = (auth.uid()::text || '/avatar'));

create policy "Users can upload their own avatar"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and name = (auth.uid()::text || '/avatar'));

create policy "Users can replace their own avatar"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and name = (auth.uid()::text || '/avatar'))
  with check (bucket_id = 'avatars' and name = (auth.uid()::text || '/avatar'));

create policy "Users can delete their own avatar"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and name = (auth.uid()::text || '/avatar'));
