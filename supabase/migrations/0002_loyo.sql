-- ════════════════════════════════════════════════════════════════════
-- 0002 · Loyo : propriétaires, biens, locataires, baux, échéances, paiements
-- ════════════════════════════════════════════════════════════════════
-- Règle absolue : un compte = une agence. Une agence ne voit, ne modifie
-- et ne relie jamais rien qui appartient à une autre.
--
-- Trois verrous, l'un derrière l'autre :
--   1. user_id sur chaque ligne, rempli d'office avec auth.uid() ;
--   2. la RLS : 4 policies par table, qui comparent auth.uid() à user_id ;
--   3. des clés étrangères COMPOSÉES (x_id, user_id) : la base elle-même
--      refuse qu'un bail vise le bien d'une autre agence, même si la RLS
--      venait à être mal écrite un jour.
--
-- Montants : integer en FCFA (pas de centimes), toujours positifs.
-- ════════════════════════════════════════════════════════════════════


-- ─── 1. Propriétaires ───────────────────────────────────────────────
-- Les clients de l'agence : ceux à qui appartiennent les logements.
-- jeton_rapport : le secret du lien de rapport public (64 caractères aléatoires).
create table public.proprietaires (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  nom_complet    text not null check (char_length(nom_complet) between 2 and 120),
  telephone      text check (telephone is null or telephone ~ '^\+[1-9][0-9]{7,14}$'),
  email          text check (email is null or (char_length(email) <= 254
                   and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  pays           text not null default 'Côte d''Ivoire'
                 check (char_length(pays) between 2 and 60),
  jeton_rapport  text not null unique
                 default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
                 check (char_length(jeton_rapport) >= 32),
  cree_le        timestamptz not null default now(),
  unique (id, user_id)
);
comment on table public.proprietaires is 'Les propriétaires des logements gérés par l''agence.';
comment on column public.proprietaires.jeton_rapport is 'Secret du lien /rapport/[jeton]. Régénérable.';


-- ─── 2. Biens ───────────────────────────────────────────────────────
-- Les logements (ou locaux) gérés. Chacun appartient à un propriétaire
-- DE LA MÊME AGENCE (clé composée).
create table public.biens (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid()
                   references auth.users (id) on delete cascade,
  proprietaire_id  uuid not null,
  nom              text not null check (char_length(nom) between 2 and 80),
  adresse          text check (adresse is null or char_length(adresse) <= 200),
  quartier         text not null check (char_length(quartier) between 2 and 60),
  ville            text not null default 'Abidjan' check (char_length(ville) between 2 and 60),
  type             text not null default 'appartement'
                   check (type in ('studio', 'appartement', 'villa', 'magasin', 'bureau')),
  cree_le          timestamptz not null default now(),
  unique (id, user_id),
  -- Un propriétaire qui a encore des biens ne peut pas être supprimé.
  foreign key (proprietaire_id, user_id)
    references public.proprietaires (id, user_id) on delete restrict
);
comment on table public.biens is 'Les logements et locaux gérés par l''agence.';


-- ─── 3. Locataires ──────────────────────────────────────────────────
create table public.locataires (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
               references auth.users (id) on delete cascade,
  nom_complet  text not null check (char_length(nom_complet) between 2 and 120),
  -- Format international, sans espace : +2250700000001
  telephone    text not null check (telephone ~ '^\+[1-9][0-9]{7,14}$'),
  cree_le      timestamptz not null default now(),
  unique (id, user_id)
);
comment on table public.locataires is 'Les locataires. Téléphone au format international (+225…).';


-- ─── 4. Baux ────────────────────────────────────────────────────────
-- Un bail relie un bien et un locataire de la même agence.
-- fin = null : le bail est en cours.
create table public.baux (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  bien_id        uuid not null,
  locataire_id   uuid not null,
  loyer_mensuel  integer not null check (loyer_mensuel > 0 and loyer_mensuel <= 100000000),
  jour_echeance  smallint not null default 5 check (jour_echeance between 1 and 28),
  debut          date not null,
  fin            date check (fin is null or fin >= debut),
  cree_le        timestamptz not null default now(),
  unique (id, user_id),
  -- Supprimer un bien efface son historique de baux (voir le garde-fou plus bas :
  -- impossible tant qu'un bail est en cours).
  foreign key (bien_id, user_id)
    references public.biens (id, user_id) on delete cascade,
  -- Un locataire qui a des baux ne peut pas être supprimé.
  foreign key (locataire_id, user_id)
    references public.locataires (id, user_id) on delete restrict
);
comment on table public.baux is 'Les baux. fin null = bail en cours.';

-- Un seul bail en cours par bien.
create unique index baux_un_seul_actif_par_bien
  on public.baux (bien_id) where fin is null;


-- ─── 5. Échéances ───────────────────────────────────────────────────
-- Ce qui est dû pour un bail, un mois donné. Une seule par bail et par mois.
-- Le statut (payée, partielle, en retard, à venir) n'est JAMAIS stocké :
-- il est calculé dans vue_echeances.
create table public.echeances (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
               references auth.users (id) on delete cascade,
  bail_id      uuid not null,
  mois         date not null check (extract(day from mois) = 1),
  montant_du   integer not null check (montant_du > 0 and montant_du <= 100000000),
  date_limite  date not null,
  cree_le      timestamptz not null default now(),
  unique (id, user_id),
  unique (bail_id, mois),
  foreign key (bail_id, user_id)
    references public.baux (id, user_id) on delete cascade
);
comment on table public.echeances is 'Le loyer dû pour un bail et un mois (mois = 1er jour du mois).';


-- ─── 6. Paiements de loyer ──────────────────────────────────────────
-- Un ou plusieurs encaissements pour une échéance (un paiement partiel est possible).
create table public.paiements_loyer (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
               references auth.users (id) on delete cascade,
  echeance_id  uuid not null,
  montant      integer not null check (montant > 0 and montant <= 100000000),
  paye_le      date not null default current_date,
  moyen        text not null default 'especes'
               check (moyen in ('especes', 'mobile_money', 'virement')),
  note         text check (note is null or char_length(note) <= 200),
  cree_le      timestamptz not null default now(),
  unique (id, user_id),
  foreign key (echeance_id, user_id)
    references public.echeances (id, user_id) on delete cascade
);
comment on table public.paiements_loyer is 'Les encaissements de loyer.';


-- ─── 7. Index : user_id et chaque clé étrangère ─────────────────────
create index proprietaires_user_id_idx   on public.proprietaires (user_id);
create index biens_user_id_idx           on public.biens (user_id);
create index biens_proprietaire_idx      on public.biens (proprietaire_id, user_id);
create index locataires_user_id_idx      on public.locataires (user_id);
create index baux_user_id_idx            on public.baux (user_id);
create index baux_bien_idx               on public.baux (bien_id, user_id);
create index baux_locataire_idx          on public.baux (locataire_id, user_id);
create index echeances_user_id_idx       on public.echeances (user_id);
create index echeances_bail_idx          on public.echeances (bail_id, user_id);
create index echeances_user_mois_idx     on public.echeances (user_id, mois);
create index paiements_user_id_idx       on public.paiements_loyer (user_id);
create index paiements_echeance_idx      on public.paiements_loyer (echeance_id, user_id);


-- ─── 8. RLS : 4 policies par table ──────────────────────────────────
-- (select auth.uid()) est évalué une seule fois par requête (performance).
alter table public.proprietaires   enable row level security;
alter table public.biens           enable row level security;
alter table public.locataires      enable row level security;
alter table public.baux            enable row level security;
alter table public.echeances       enable row level security;
alter table public.paiements_loyer enable row level security;

-- proprietaires
create policy "proprietaires : lire"      on public.proprietaires for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "proprietaires : ajouter"   on public.proprietaires for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "proprietaires : modifier"  on public.proprietaires for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "proprietaires : supprimer" on public.proprietaires for delete to authenticated
  using ((select auth.uid()) = user_id);

-- biens
create policy "biens : lire"      on public.biens for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "biens : ajouter"   on public.biens for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "biens : modifier"  on public.biens for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "biens : supprimer" on public.biens for delete to authenticated
  using ((select auth.uid()) = user_id);

-- locataires
create policy "locataires : lire"      on public.locataires for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "locataires : ajouter"   on public.locataires for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "locataires : modifier"  on public.locataires for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "locataires : supprimer" on public.locataires for delete to authenticated
  using ((select auth.uid()) = user_id);

-- baux
create policy "baux : lire"      on public.baux for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "baux : ajouter"   on public.baux for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "baux : modifier"  on public.baux for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "baux : supprimer" on public.baux for delete to authenticated
  using ((select auth.uid()) = user_id);

-- echeances
create policy "echeances : lire"      on public.echeances for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "echeances : ajouter"   on public.echeances for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "echeances : modifier"  on public.echeances for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "echeances : supprimer" on public.echeances for delete to authenticated
  using ((select auth.uid()) = user_id);

-- paiements_loyer
create policy "paiements : lire"      on public.paiements_loyer for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "paiements : ajouter"   on public.paiements_loyer for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "paiements : modifier"  on public.paiements_loyer for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "paiements : supprimer" on public.paiements_loyer for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Les visiteurs anonymes n'ont rien à faire sur ces tables (le rapport passe
-- par la fonction rapport_proprietaire).
revoke all on public.proprietaires, public.biens, public.locataires,
              public.baux, public.echeances, public.paiements_loyer from anon;


-- ─── 9. Garde-fou : pas de suppression d'un bien loué ───────────────
create or replace function public.empecher_suppression_bien_loue()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if exists (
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

create trigger biens_pas_de_suppression_si_loue
  before delete on public.biens
  for each row execute function public.empecher_suppression_bien_loue();


-- ─── 10. Vue des échéances, avec le statut calculé ──────────────────
-- security_invoker : la vue s'exécute avec les droits de la personne
-- connectée, donc la RLS des tables s'applique. Une agence ne voit que
-- ses échéances.
create view public.vue_echeances
with (security_invoker = true) as
select
  e.id,
  e.user_id,
  e.bail_id,
  e.mois,
  e.montant_du,
  e.date_limite,
  bx.bien_id,
  bi.nom            as bien_nom,
  bi.quartier       as bien_quartier,
  bx.locataire_id,
  lo.nom_complet    as locataire_nom,
  lo.telephone      as locataire_telephone,
  bi.proprietaire_id,
  pr.nom_complet    as proprietaire_nom,
  coalesce(pa.total, 0)::integer                          as total_paye,
  greatest(e.montant_du - coalesce(pa.total, 0), 0)::integer as reste_du,
  case
    when coalesce(pa.total, 0) >= e.montant_du then 'payee'
    when e.date_limite < current_date          then 'en_retard'
    when coalesce(pa.nombre, 0) > 0            then 'partielle'
    else 'a_venir'
  end as statut
from public.echeances e
join public.baux bx         on bx.id = e.bail_id         and bx.user_id = e.user_id
join public.biens bi        on bi.id = bx.bien_id        and bi.user_id = e.user_id
join public.locataires lo   on lo.id = bx.locataire_id   and lo.user_id = e.user_id
join public.proprietaires pr on pr.id = bi.proprietaire_id and pr.user_id = e.user_id
left join lateral (
  select sum(p.montant) as total, count(*) as nombre
  from public.paiements_loyer p
  where p.echeance_id = e.id and p.user_id = e.user_id
) pa on true;

comment on view public.vue_echeances is
  'Échéances enrichies : bien, locataire, propriétaire, payé, reste dû, statut calculé (payee, en_retard, partielle, a_venir).';

revoke all on public.vue_echeances from anon;
grant select on public.vue_echeances to authenticated;


-- ─── 11. Générer les échéances d'un mois ────────────────────────────
-- Crée l'échéance du mois pour chaque bail de l'agence connectée qui
-- court ce mois-là. Peut être relancée autant de fois qu'on veut :
-- « on conflict do nothing » empêche tout doublon.
-- SECURITY INVOKER : la RLS s'applique, l'agence ne touche que ses baux.
create or replace function public.generer_echeances(p_mois date)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_mois  date := date_trunc('month', p_mois)::date;
  v_fin   date := (date_trunc('month', p_mois) + interval '1 month - 1 day')::date;
  v_moi   uuid := (select auth.uid());
  v_cree  integer;
begin
  if v_moi is null or p_mois is null then
    return 0;
  end if;

  insert into public.echeances (user_id, bail_id, mois, montant_du, date_limite)
  select b.user_id, b.id, v_mois, b.loyer_mensuel, v_mois + (b.jour_echeance - 1)
  from public.baux b
  where b.user_id = v_moi
    and b.debut <= v_fin                       -- le bail a commencé avant la fin du mois
    and (b.fin is null or b.fin >= v_mois)     -- et n'était pas terminé avant le début du mois
  on conflict (bail_id, mois) do nothing;

  get diagnostics v_cree = row_count;
  return v_cree;
end;
$$;

revoke execute on function public.generer_echeances(date) from public, anon;
grant execute on function public.generer_echeances(date) to authenticated;


-- ─── 12. Régénérer le lien de rapport d'un propriétaire ─────────────
-- Nouveau jeton : l'ancien lien cesse de fonctionner immédiatement.
create or replace function public.regenerer_jeton_rapport(p_proprietaire uuid)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_jeton text;
begin
  update public.proprietaires
     set jeton_rapport = replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
   where id = p_proprietaire
     and user_id = (select auth.uid())
  returning jeton_rapport into v_jeton;
  return v_jeton;
end;
$$;

revoke execute on function public.regenerer_jeton_rapport(uuid) from public, anon;
grant execute on function public.regenerer_jeton_rapport(uuid) to authenticated;


-- ─── 13. Le rapport public d'un propriétaire ────────────────────────
-- Appelée SANS compte, depuis /rapport/[jeton]. SECURITY DEFINER pour
-- lire au-delà de la RLS, mais elle ne renvoie QUE les biens du
-- propriétaire dont le jeton correspond, et seulement ces colonnes :
-- nom du propriétaire, nom de l'agence, bien, quartier, dû, payé, statut.
-- Jeton absent ou de moins de 32 caractères : aucune ligne.
-- Un bien sans échéance ce mois-là apparaît avec le statut « vacant ».
create or replace function public.rapport_proprietaire(p_jeton text, p_mois date)
returns table (
  proprietaire_nom  text,
  agence_nom        text,
  bien_nom          text,
  quartier          text,
  montant_du        integer,
  total_paye        integer,
  statut            text
)
language sql
stable
security definer
set search_path = ''
as $$
  with proprio as (
    select p.id, p.user_id, p.nom_complet
    from public.proprietaires p
    where p_jeton is not null
      and char_length(p_jeton) >= 32
      and p.jeton_rapport = p_jeton
  ),
  mois as (
    select date_trunc('month', coalesce(p_mois, current_date))::date as debut
  )
  select
    pr.nom_complet,
    pf.nom_agence,
    bi.nom,
    bi.quartier,
    ec.montant_du,
    coalesce(pa.total, 0)::integer,
    case
      when bi.id is null               then null
      when ec.id is null               then 'vacant'
      when coalesce(pa.total, 0) >= ec.montant_du then 'payee'
      when ec.date_limite < current_date then 'en_retard'
      when coalesce(pa.nombre, 0) > 0  then 'partielle'
      else 'a_venir'
    end
  from proprio pr
  cross join mois m
  left join public.profils pf on pf.user_id = pr.user_id
  left join public.biens bi   on bi.proprietaire_id = pr.id and bi.user_id = pr.user_id
  left join public.baux bx    on bx.bien_id = bi.id and bx.user_id = pr.user_id
                              and bx.debut <= (m.debut + interval '1 month - 1 day')::date
                              and (bx.fin is null or bx.fin >= m.debut)
  left join public.echeances ec on ec.bail_id = bx.id and ec.user_id = pr.user_id
                                and ec.mois = m.debut
  left join lateral (
    select sum(p.montant) as total, count(*) as nombre
    from public.paiements_loyer p
    where p.echeance_id = ec.id and p.user_id = pr.user_id
  ) pa on true
  order by bi.quartier nulls last, bi.nom;
$$;

revoke execute on function public.rapport_proprietaire(text, date) from public;
grant execute on function public.rapport_proprietaire(text, date) to anon, authenticated;
