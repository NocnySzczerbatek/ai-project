-- ============================================================
-- MIGRACJA PRZYROSTOWA (2026-09-06, część 6) — wklej TYLKO ten plik do Supabase
-- SQL Editor. Nowa kolumna + nowa funkcja — bezpieczne, idempotentne.
--
-- Kreator profilu: avatar Trenera (jednorazowy wybor z ograniczonej,
-- zweryfikowanej puli gatunkow — bez dowolnego ID z klienta).
-- ============================================================

alter table profiles add column if not exists avatar_species_id int;

create or replace function rpc_set_avatar(p_species_id int) returns void as $$
begin
  if p_species_id is null or p_species_id not in (25,133,1,4,7,39,54,52,58,143,94,448) then
    raise exception 'Nieprawidlowy avatar';
  end if;
  update profiles set avatar_species_id = p_species_id where id = auth.uid() and avatar_species_id is null;
  if not found then raise exception 'Avatar zostal juz wybrany albo brak profilu gracza'; end if;
end;
$$ language plpgsql security definer set search_path = public;
revoke all on function rpc_set_avatar(int) from public;
grant execute on function rpc_set_avatar(int) to authenticated;
