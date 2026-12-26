-- Előtte hozz létre fiókot az Authentication > Users felületen.
-- A két alábbi értéket módosítsd; ne adj meg jelszót.
do $$
declare
  wanted_email text := 'YOUR_EMAIL@example.com';
  wanted_username text := 'anna';
  picked uuid;
begin
  select id into picked from auth.users where lower(email) = lower(wanted_email);
  if picked is null then raise exception 'Ehhez az e-mailhez nincs Auth fiók.'; end if;
  insert into public.study_members(user_id,username,enabled)
  values(picked,lower(wanted_username),true)
  on conflict(user_id) do update set username=excluded.username, enabled=true;
end;
$$;
-- Ellenőrzés:
select username,enabled,created_at from public.study_members order by created_at;
