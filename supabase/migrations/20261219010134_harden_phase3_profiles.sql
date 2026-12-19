-- Make the profile API surface explicit. RLS controls rows; grants control
-- whether a Data API role can reach the object at all.
revoke all on table public.profiles from anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;

-- Existing users created before the profile trigger was installed also need a
-- profile row. Authorization never depends on user-editable metadata.
insert into public.profiles (user_id, display_name)
select id, nullif(raw_user_meta_data ->> 'full_name', '')
from auth.users
on conflict (user_id) do nothing;

-- Trigger helpers do not need to be callable through the Data API.
revoke all on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_profile_updated_at()
  from public, anon, authenticated;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_profile_updated_at();

-- Account deletion must bypass auth.users privileges, so this RPC remains a
-- narrowly scoped SECURITY DEFINER endpoint. Validate both the caller and the
-- live session before performing the destructive operation.
create or replace function public.delete_user_account()
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  caller_session_id uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
begin
  if caller_id is null or caller_session_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from auth.sessions
    where id = caller_session_id and user_id = caller_id
  ) then
    raise exception 'Active session required';
  end if;

  delete from auth.users where id = caller_id;
end;
$$;

revoke all on function public.delete_user_account()
  from public, anon, authenticated;
grant execute on function public.delete_user_account() to authenticated;
