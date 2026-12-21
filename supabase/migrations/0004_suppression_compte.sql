-- ════════════════════════════════════════════════════════════════════
-- 0004 · Supprimer un compte efface toujours toutes ses données
-- ════════════════════════════════════════════════════════════════════
-- Le garde-fou de 0002 (« pas de suppression d'un bien loué ») bloquait
-- aussi la suppression d'un compte entier : auth.users → biens (cascade)
-- déclenchait l'erreur dès qu'un bail était en cours.
--
-- Correction : le garde-fou ne s'applique qu'à une suppression DIRECTE
-- d'un bien (profondeur de déclencheur 1). Une suppression en cascade
-- (venue de la suppression du compte) passe toujours.

create or replace function public.empecher_suppression_bien_loue()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- pg_trigger_depth() > 1 : suppression en cascade (le compte est supprimé).
  if pg_catalog.pg_trigger_depth() = 1 and exists (
    select 1 from public.baux b
    where b.bien_id = old.id and b.user_id = old.user_id and b.fin is null
  ) then
    raise exception 'Ce bien a un bail en cours. Termine le bail avant de supprimer le bien.'
      using errcode = 'P0001';
  end if;
  return old;
end;
$$;

revoke execute on function public.empecher_suppression_bien_loue() from public, anon, authenticated;
