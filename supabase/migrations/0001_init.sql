-- ════════════════════════════════════════════════════════════════════
-- 0001 · Le socle : un profil par compte (= une agence)
-- ════════════════════════════════════════════════════════════════════
-- Un compte Supabase = une agence. Le profil garde le nom de l'agence
-- (utilisé dans les relances WhatsApp et les rapports) et son plan.
-- Le plan ne peut PAS être modifié par l'agence elle-même : seul le
-- futur système de paiement (côté serveur, hors de l'application) le fera.

create table public.profils (
  user_id     uuid primary key default auth.uid()
              references auth.users (id) on delete cascade,
  nom_agence  text not null default 'Mon agence'
              check (char_length(nom_agence) between 2 and 80),
  telephone   text
              check (telephone is null or telephone ~ '^\+[1-9][0-9]{7,14}$'),
  plan        text not null default 'gratuit'
              check (plan in ('gratuit', 'pro')),
  cree_le     timestamptz not null default now()
);

comment on table public.profils is 'Une ligne par agence (= un compte).';

alter table public.profils enable row level security;

-- Lire et modifier SON profil uniquement.
create policy "profils : lire le sien" on public.profils
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "profils : modifier le sien" on public.profils
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Pas de policy insert ni delete : le profil est créé par le déclencheur
-- ci-dessous et supprimé avec le compte (on delete cascade).

-- L'agence ne peut modifier que son nom et son téléphone, jamais son plan.
revoke update on public.profils from authenticated, anon;
grant update (nom_agence, telephone) on public.profils to authenticated;

-- Création automatique du profil à l'inscription.
create or replace function public.creer_profil_a_l_inscription()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nom text := nullif(trim(coalesce(new.raw_user_meta_data ->> 'nom_agence', '')), '');
begin
  if v_nom is null or char_length(v_nom) < 2 then
    v_nom := 'Mon agence';
  end if;
  insert into public.profils (user_id, nom_agence)
  values (new.id, left(v_nom, 80))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.creer_profil_a_l_inscription() from public, anon, authenticated;

create trigger a_l_inscription_creer_profil
  after insert on auth.users
  for each row execute function public.creer_profil_a_l_inscription();
