begin;
select plan(8);

select has_table('public', 'profiles', 'profiles table exists');

select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'profiles has RLS enabled'
);

select results_eq(
  $$select privilege_type::text
    from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'profiles'
      and grantee = 'authenticated'
    order by privilege_type$$,
  $$values ('INSERT'), ('SELECT'), ('UPDATE')$$,
  'authenticated receives only the required profile grants'
);

select is_empty(
  $$select 1
    from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'profiles'
      and grantee = 'anon'$$,
  'anonymous users receive no profile grants'
);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at
) values
  (
    '10000000-0000-4000-8000-000000000001',
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated', 'one@example.com', '', now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now()
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated', 'two@example.com', '', now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now()
  );

set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);

select results_eq(
  'select count(*) from public.profiles',
  array[1::bigint],
  'a user sees only their own profile'
);

select lives_ok(
  $$update public.profiles
    set display_name = 'Owner'
    where user_id = '10000000-0000-4000-8000-000000000001'$$,
  'a user can update their own profile'
);

select is_empty(
  $$update public.profiles
    set display_name = 'Intruder'
    where user_id = '20000000-0000-4000-8000-000000000002'
    returning 1$$,
  'a user cannot update another profile'
);

select throws_ok(
  $$insert into public.profiles (user_id, display_name)
    values ('30000000-0000-4000-8000-000000000003', 'Intruder')$$,
  '42501',
  null,
  'a user cannot insert a profile owned by another identity'
);

reset role;
select * from finish();
rollback;
