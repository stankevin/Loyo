-- ════════════════════════════════════════════════════════════════════
-- 0007 · Espace admin : admins, abonnements, paiements, journal
-- ════════════════════════════════════════════════════════════════════
-- Principes :
--  · Personne ne devient admin depuis le site : la table admins n'a
--    aucune policy, on l'alimente seulement en SQL (console Supabase).
--  · L'application n'utilise PAS la clé secrète. Tout ce que l'admin lit
--    ou fait passe par des fonctions admin_… (security definer) qui
--    commencent toutes par vérifier est_admin().
--  · Une agence voit son propre abonnement et ses paiements, mais ne peut
--    jamais les écrire : pas de policy insert/update/delete (exception
--    voulue à la règle des 4 policies, notée dans CLAUDE.md).
--  · Chaque action admin écrit une ligne dans journal_admin, dans la
--    même transaction que l'action.

-- ─── Les admins ─────────────────────────────────────────────────────
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
comment on table public.admins is 'Les comptes qui ouvrent /admin. Aucune policy : modifiable seulement en SQL.';
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke execute on function public.est_admin() from public, anon;
grant execute on function public.est_admin() to authenticated;

-- Garde commune à toutes les fonctions admin_…
create or replace function public.exiger_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.est_admin() then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  return (select auth.uid());
end;
$$;
revoke execute on function public.exiger_admin() from public, anon, authenticated;

-- ─── Le journal des actions admin ───────────────────────────────────
create table public.journal_admin (
  id         uuid primary key default gen_random_uuid(),
  admin_id   uuid references auth.users (id) on delete set null,
  action     text not null check (action in ('activer', 'prolonger', 'changer_plan', 'suspendre')),
  cible      uuid,          -- le compte visé (pas de clé étrangère : l'historique survit à sa suppression)
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
comment on table public.journal_admin is 'Chaque action admin. Écrit seulement par les fonctions admin_….';
create index journal_admin_cible_idx on public.journal_admin (cible, created_at desc);
create index journal_admin_date_idx on public.journal_admin (created_at desc);
alter table public.journal_admin enable row level security;
revoke all on public.journal_admin from anon, authenticated;
grant select on public.journal_admin to authenticated;
create policy "admins lisent le journal" on public.journal_admin
  for select to authenticated using ((select public.est_admin()));

-- ─── Les abonnements (un par agence) ────────────────────────────────
-- statut : essai | actif | suspendu. fin = fin de l'essai ou de la
-- période payée. Les états affichés (Expire bientôt, Expiré, Inactif)
-- se déduisent de statut, plan et fin.
create table public.abonnements (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  plan       text not null default 'pro' check (plan in ('gratuit', 'pro')),
  statut     text not null default 'essai' check (statut in ('essai', 'actif', 'suspendu')),
  debut      date not null default current_date,
  fin        date,
  modifie_le timestamptz not null default now(),
  check (fin is null or fin >= debut)
);
comment on table public.abonnements is 'L''abonnement de chaque agence. Lecture : l''agence elle-même et les admins. Écriture : fonctions admin_… seulement.';
alter table public.abonnements enable row level security;
revoke all on public.abonnements from anon, authenticated;
grant select on public.abonnements to authenticated;
create policy "lire son abonnement, ou tout si admin" on public.abonnements
  for select to authenticated
  using ((select auth.uid()) = user_id or (select public.est_admin()));

-- ─── Les paiements d'abonnement (ton argent) ────────────────────────
create table public.paiements_abonnement (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users (id) on delete set null,
  agence      text not null check (char_length(agence) between 1 and 80),  -- nom au moment du paiement
  montant     numeric(10, 2) not null check (montant > 0 and montant <= 100000),
  devise      text not null default 'USD' check (devise in ('USD', 'XOF')),
  fournisseur text not null default 'manuel' check (char_length(fournisseur) between 2 and 40),
  reference   text not null check (char_length(reference) between 3 and 80),
  statut      text not null default 'valide' check (statut in ('a_verifier', 'valide', 'rembourse')),
  jours       smallint not null default 30 check (jours between 1 and 366),
  paye_le     timestamptz not null default now(),
  saisi_par   uuid references auth.users (id) on delete set null,
  unique (fournisseur, reference)
);
comment on table public.paiements_abonnement is 'Les paiements reçus pour les abonnements. Une référence ne sert qu''une fois par fournisseur.';
create index paiements_abonnement_user_idx on public.paiements_abonnement (user_id, paye_le desc);
create index paiements_abonnement_date_idx on public.paiements_abonnement (paye_le desc);
alter table public.paiements_abonnement enable row level security;
revoke all on public.paiements_abonnement from anon, authenticated;
grant select on public.paiements_abonnement to authenticated;
create policy "lire ses paiements, ou tout si admin" on public.paiements_abonnement
  for select to authenticated
  using ((select auth.uid()) = user_id or (select public.est_admin()));

-- ─── Essai de 14 jours à l'inscription ──────────────────────────────
create or replace function public.ouvrir_essai_a_l_inscription()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.abonnements (user_id, plan, statut, debut, fin)
  values (new.user_id, 'pro', 'essai', current_date, current_date + 14)
  on conflict (user_id) do nothing;
  update public.profils set plan = 'pro' where user_id = new.user_id;
  return new;
end;
$$;
revoke execute on function public.ouvrir_essai_a_l_inscription() from public, anon, authenticated;
create trigger a_l_inscription_ouvrir_essai
  after insert on public.profils
  for each row execute function public.ouvrir_essai_a_l_inscription();

-- Comptes déjà inscrits : plan gratuit, sans essai.
insert into public.abonnements (user_id, plan, statut, debut, fin)
select p.user_id, 'gratuit', 'actif', p.cree_le::date, null from public.profils p
on conflict (user_id) do nothing;

-- ─── Le plan réellement appliqué ────────────────────────────────────
-- 'pro' seulement si l'essai ou la période payée court encore.
create or replace function public.plan_effectif(p_user uuid default null)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when a.statut in ('essai', 'actif') and a.plan = 'pro' and a.fin is not null and a.fin >= current_date then 'pro'
    else 'gratuit'
  end
  from (select 1) x
  left join public.abonnements a on a.user_id = coalesce(p_user, (select auth.uid()))
  -- une agence ne lit que le sien ; un admin peut demander celui d'un autre
  where p_user is null or p_user = (select auth.uid()) or public.est_admin();
$$;
revoke execute on function public.plan_effectif(uuid) from public, anon;
grant execute on function public.plan_effectif(uuid) to authenticated;

-- ─── Dernière activité (au plus une écriture toutes les 5 minutes) ──
alter table public.profils add column derniere_activite timestamptz;
comment on column public.profils.derniere_activite is 'Dernière page ouverte dans l''espace agence. Mise à jour par noter_activite(), 5 minutes au plus souvent.';

create or replace function public.noter_activite()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profils
     set derniere_activite = now()
   where user_id = (select auth.uid())
     and (derniere_activite is null or derniere_activite < now() - interval '5 minutes');
$$;
revoke execute on function public.noter_activite() from public, anon;
grant execute on function public.noter_activite() to authenticated;

-- ─── Lectures admin ─────────────────────────────────────────────────
-- Toutes les agences (ou une seule) avec e-mail, connexions, abonnement et usage.
create or replace function public.admin_utilisateurs(p_user uuid default null)
returns table (
  user_id           uuid,
  email             text,
  nom_agence        text,
  telephone         text,
  inscrit_le        timestamptz,
  derniere_connexion timestamptz,
  derniere_activite timestamptz,
  plan              text,
  statut            text,
  debut             date,
  fin               date,
  nb_biens          integer,
  nb_baux_actifs    integer,
  nb_locataires     integer,
  nb_annonces_en_ligne integer,
  est_admin         boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return query
  select
    u.id,
    u.email::text,
    coalesce(p.nom_agence, '—'),
    p.telephone,
    u.created_at,
    u.last_sign_in_at,
    p.derniere_activite,
    coalesce(a.plan, 'gratuit'),
    coalesce(a.statut, 'actif'),
    a.debut,
    a.fin,
    (select count(*)::integer from public.biens b where b.user_id = u.id),
    (select count(*)::integer from public.baux x where x.user_id = u.id and x.fin is null),
    (select count(*)::integer from public.locataires l where l.user_id = u.id),
    (select count(*)::integer from public.annonces n where n.user_id = u.id and n.publiee),
    exists (select 1 from public.admins ad where ad.user_id = u.id)
  from auth.users u
  left join public.profils p on p.user_id = u.id
  left join public.abonnements a on a.user_id = u.id
  where p_user is null or u.id = p_user
  order by u.created_at desc;
end;
$$;
revoke execute on function public.admin_utilisateurs(uuid) from public, anon;
grant execute on function public.admin_utilisateurs(uuid) to authenticated;

-- ─── Actions admin ──────────────────────────────────────────────────
-- Activer N jours après un paiement : enregistre le paiement, prolonge
-- à partir de la fin actuelle (ou d'aujourd'hui si elle est passée).
create or replace function public.admin_activer(
  p_user      uuid,
  p_reference text,
  p_montant   numeric default 49,
  p_devise    text default 'USD',
  p_jours     integer default 30
)
returns date
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_agence text;
  v_ref text := trim(coalesce(p_reference, ''));
  v_fin date;
begin
  select nom_agence into v_agence from public.profils where user_id = p_user;
  if v_agence is null then
    raise exception 'Compte introuvable' using errcode = 'P0002';
  end if;
  if char_length(v_ref) < 3 or char_length(v_ref) > 80 then
    raise exception 'Référence invalide' using errcode = '22023';
  end if;
  if p_jours not between 1 and 366 then
    raise exception 'Durée invalide' using errcode = '22023';
  end if;

  insert into public.paiements_abonnement (user_id, agence, montant, devise, fournisseur, reference, statut, jours, saisi_par)
  values (p_user, v_agence, p_montant, p_devise, 'manuel', v_ref, 'valide', p_jours, v_admin);

  insert into public.abonnements as a (user_id, plan, statut, debut, fin)
  values (p_user, 'pro', 'actif', current_date, current_date + p_jours)
  on conflict (user_id) do update set
    plan = 'pro',
    statut = 'actif',
    debut = case when a.statut = 'actif' and a.fin >= current_date then a.debut else current_date end,
    fin = greatest(coalesce(a.fin, current_date), current_date) + p_jours,
    modifie_le = now()
  returning fin into v_fin;

  update public.profils set plan = 'pro' where user_id = p_user;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'activer', p_user, jsonb_build_object(
    'agence', v_agence, 'reference', v_ref, 'montant', p_montant, 'devise', p_devise, 'jours', p_jours, 'fin', v_fin));
  return v_fin;
end;
$$;

-- Prolonger sans paiement (geste commercial, retard de paiement…).
create or replace function public.admin_prolonger(p_user uuid, p_jours integer default 30, p_motif text default null)
returns date
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_agence text;
  v_fin date;
begin
  select nom_agence into v_agence from public.profils where user_id = p_user;
  if v_agence is null then
    raise exception 'Compte introuvable' using errcode = 'P0002';
  end if;
  if p_jours not between 1 and 366 then
    raise exception 'Durée invalide' using errcode = '22023';
  end if;

  insert into public.abonnements as a (user_id, plan, statut, debut, fin)
  values (p_user, 'pro', 'actif', current_date, current_date + p_jours)
  on conflict (user_id) do update set
    plan = 'pro',
    statut = case when a.statut = 'essai' then 'essai' else 'actif' end,
    fin = greatest(coalesce(a.fin, current_date), current_date) + p_jours,
    modifie_le = now()
  returning fin into v_fin;

  update public.profils set plan = 'pro' where user_id = p_user;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'prolonger', p_user, jsonb_build_object(
    'agence', v_agence, 'jours', p_jours, 'fin', v_fin, 'motif', left(nullif(trim(coalesce(p_motif, '')), ''), 200)));
  return v_fin;
end;
$$;

create or replace function public.admin_changer_plan(p_user uuid, p_plan text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_agence text;
  v_avant text;
begin
  if p_plan not in ('gratuit', 'pro') then
    raise exception 'Plan inconnu' using errcode = '22023';
  end if;
  select nom_agence into v_agence from public.profils where user_id = p_user;
  if v_agence is null then
    raise exception 'Compte introuvable' using errcode = 'P0002';
  end if;
  select plan into v_avant from public.abonnements where user_id = p_user;

  insert into public.abonnements as a (user_id, plan, statut)
  values (p_user, p_plan, 'actif')
  on conflict (user_id) do update set plan = p_plan, modifie_le = now();
  update public.profils set plan = p_plan where user_id = p_user;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'changer_plan', p_user, jsonb_build_object('agence', v_agence, 'avant', v_avant, 'apres', p_plan));
end;
$$;

-- Suspendre : l'agence garde ses données et son accès, mais repasse aux
-- limites du plan gratuit jusqu'à la prochaine activation.
create or replace function public.admin_suspendre(p_user uuid, p_motif text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_agence text;
begin
  select nom_agence into v_agence from public.profils where user_id = p_user;
  if v_agence is null then
    raise exception 'Compte introuvable' using errcode = 'P0002';
  end if;

  insert into public.abonnements as a (user_id, plan, statut)
  values (p_user, 'pro', 'suspendu')
  on conflict (user_id) do update set statut = 'suspendu', modifie_le = now();
  update public.profils set plan = 'gratuit' where user_id = p_user;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'suspendre', p_user, jsonb_build_object(
    'agence', v_agence, 'motif', left(nullif(trim(coalesce(p_motif, '')), ''), 200)));
end;
$$;

revoke execute on function public.admin_activer(uuid, text, numeric, text, integer) from public, anon;
revoke execute on function public.admin_prolonger(uuid, integer, text) from public, anon;
revoke execute on function public.admin_changer_plan(uuid, text) from public, anon;
revoke execute on function public.admin_suspendre(uuid, text) from public, anon;
grant execute on function public.admin_activer(uuid, text, numeric, text, integer) to authenticated;
grant execute on function public.admin_prolonger(uuid, integer, text) to authenticated;
grant execute on function public.admin_changer_plan(uuid, text) to authenticated;
grant execute on function public.admin_suspendre(uuid, text) to authenticated;

-- ─── Le premier admin ───────────────────────────────────────────────
-- Ne fait rien si le compte n'existe pas encore : on relancera cette
-- ligne seule après ton inscription.
insert into public.admins (user_id)
select id from auth.users where lower(email) = 'kevinstanislas@yahoo.fr'
on conflict (user_id) do nothing;
