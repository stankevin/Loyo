-- ════════════════════════════════════════════════════════════════════
-- 0005 · Annonces : les logements disponibles, sur une page publique
-- ════════════════════════════════════════════════════════════════════
-- Une agence décrit un logement libre (loyer, caution, avance, pièces,
-- équipements, date de disponibilité, photos) et le publie. Chaque agence
-- a une page publique /annonces/<page_annonces> qui liste ses annonces
-- publiées. Un futur locataire écrit à l'agence sur WhatsApp.
--
-- Mêmes verrous qu'en 0002 : user_id + RLS (4 policies) + clés composées.
-- Le public ne lit RIEN directement : seulement la fonction
-- annonces_publiques(), qui ne renvoie que des annonces publiées, sans le
-- nom interne du bien, sans adresse, sans propriétaire ni locataire.
-- ════════════════════════════════════════════════════════════════════


-- ─── 1. L'adresse de la page publique de l'agence ───────────────────
-- Créée par la base (fonction plus bas), jamais choisie librement :
-- l'agence ne peut pas prendre l'adresse d'une autre.
alter table public.profils
  add column page_annonces text unique
  check (page_annonces is null or page_annonces ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(page_annonces) between 4 and 70);

comment on column public.profils.page_annonces is
  'Adresse de la page publique des annonces : /annonces/<page_annonces>. Créée à la première publication.';


-- ─── 2. Annonces ────────────────────────────────────────────────────
-- Une annonce au plus par bien.
create table public.annonces (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  bien_id        uuid not null,
  publiee        boolean not null default false,
  loyer          integer not null check (loyer > 0 and loyer <= 100000000),
  caution_mois   smallint not null default 2 check (caution_mois between 0 and 12),
  avance_mois    smallint not null default 1 check (avance_mois between 0 and 12),
  chambres       smallint not null default 1 check (chambres between 0 and 20),
  douches        smallint not null default 1 check (douches between 0 and 20),
  equipements    text[] not null default '{}'
                 check (equipements <@ array['climatisation', 'eau_chaude', 'cuisine_equipee', 'meuble',
                                             'parking', 'gardien', 'groupe_electrogene', 'forage',
                                             'balcon', 'jardin', 'piscine', 'compteur_individuel']::text[]),
  disponible_le  date,
  description    text check (description is null or char_length(description) <= 1000),
  modifiee_le    timestamptz not null default now(),
  cree_le        timestamptz not null default now(),
  unique (id, user_id),
  unique (bien_id),
  foreign key (bien_id, user_id)
    references public.biens (id, user_id) on delete cascade
);
comment on table public.annonces is
  'Un logement disponible décrit pour la location. publiee = visible sur la page publique (sauf si un bail est en cours).';

alter table public.annonces enable row level security;

create policy "annonces : lire les siennes" on public.annonces
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "annonces : créer les siennes" on public.annonces
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "annonces : modifier les siennes" on public.annonces
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "annonces : supprimer les siennes" on public.annonces
  for delete to authenticated using ((select auth.uid()) = user_id);

create index annonces_user_id on public.annonces (user_id);


-- ─── 3. Photos ──────────────────────────────────────────────────────
-- Le fichier est dans le stockage (bucket « annonces »), rangé sous
-- <user_id>/<annonce_id>/<uuid>.webp ; la table garde son chemin et son ordre.
create table public.annonce_photos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
              references auth.users (id) on delete cascade,
  annonce_id  uuid not null,
  chemin      text not null unique
              check (chemin ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg|png)$'),
  ordre       smallint not null default 0 check (ordre between 0 and 99),
  cree_le     timestamptz not null default now(),
  -- Le fichier doit être rangé dans le dossier de l'agence et de son annonce.
  check (split_part(chemin, '/', 1) = user_id::text),
  check (split_part(chemin, '/', 2) = annonce_id::text),
  foreign key (annonce_id, user_id)
    references public.annonces (id, user_id) on delete cascade
);
comment on table public.annonce_photos is 'Les photos d''une annonce (8 au plus).';

alter table public.annonce_photos enable row level security;

create policy "photos : lire les siennes" on public.annonce_photos
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "photos : créer les siennes" on public.annonce_photos
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "photos : modifier les siennes" on public.annonce_photos
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "photos : supprimer les siennes" on public.annonce_photos
  for delete to authenticated using ((select auth.uid()) = user_id);

create index annonce_photos_annonce on public.annonce_photos (annonce_id, ordre);
create index annonce_photos_user_id on public.annonce_photos (user_id);

-- 8 photos au plus par annonce, même en passant à côté de l'application.
create or replace function public.limiter_photos_annonce()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select count(*) from public.annonce_photos p where p.annonce_id = new.annonce_id) >= 8 then
    raise exception 'Huit photos au plus par annonce.' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke execute on function public.limiter_photos_annonce() from public, anon, authenticated;

create trigger annonce_photos_limite
  before insert on public.annonce_photos
  for each row execute function public.limiter_photos_annonce();


-- ─── 4. Stockage des photos ─────────────────────────────────────────
-- Bucket public en lecture (ce sont des photos d'annonces, faites pour être
-- vues), 5 Mo par fichier, images seulement. Écriture : uniquement dans le
-- dossier de son propre compte.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('annonces', 'annonces', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "annonces : déposer dans son dossier" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'annonces' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "annonces : voir son dossier" on storage.objects
  for select to authenticated
  using (bucket_id = 'annonces' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "annonces : remplacer dans son dossier" on storage.objects
  for update to authenticated
  using (bucket_id = 'annonces' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'annonces' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "annonces : supprimer dans son dossier" on storage.objects
  for delete to authenticated
  using (bucket_id = 'annonces' and (storage.foldername(name))[1] = (select auth.uid())::text);


-- ─── 5. Créer l'adresse de la page publique ─────────────────────────
-- Nom de l'agence en minuscules sans accents + 4 caractères aléatoires :
-- « Kaya Immo » → « kaya-immo-3f9a ». Ne change plus ensuite.
create or replace function public.assurer_page_annonces()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_page text;
  v_base text;
begin
  if v_uid is null then
    raise exception 'Connexion requise.' using errcode = '42501';
  end if;
  select page_annonces into v_page from public.profils where user_id = v_uid;
  if v_page is not null then
    return v_page;
  end if;
  select trim(both '-' from regexp_replace(
           lower(translate(nom_agence,
             'àâäáãåçèéêëìíîïñòóôöõùúûüýÿÀÂÄÁÃÅÇÈÉÊËÌÍÎÏÑÒÓÔÖÕÙÚÛÜÝ',
             'aaaaaaceeeeiiiinooooouuuuyyaaaaaaceeeeiiiinooooouuuuy')),
           '[^a-z0-9]+', '-', 'g'))
    into v_base
    from public.profils where user_id = v_uid;
  v_base := left(coalesce(nullif(v_base, ''), 'agence'), 60);
  v_base := trim(both '-' from v_base);
  loop
    v_page := v_base || '-' || substr(md5(gen_random_uuid()::text), 1, 4);
    begin
      update public.profils set page_annonces = v_page where user_id = v_uid;
      return v_page;
    exception when unique_violation then
      -- Adresse déjà prise : on retire 4 autres caractères.
    end;
  end loop;
end;
$$;
revoke execute on function public.assurer_page_annonces() from public, anon;
grant execute on function public.assurer_page_annonces() to authenticated;


-- ─── 6. Lecture publique ────────────────────────────────────────────
-- Seulement les annonces publiées dont le bien n'a pas de bail en cours.
-- Pas de nom interne du bien, pas d'adresse, rien sur le propriétaire.
create or replace function public.annonces_publiques(p_page text)
returns table (
  agence_nom        text,
  agence_telephone  text,
  annonce_id        uuid,
  type              text,
  quartier          text,
  ville             text,
  loyer             integer,
  caution_mois      smallint,
  avance_mois       smallint,
  chambres          smallint,
  douches           smallint,
  equipements       text[],
  disponible_le     date,
  description       text,
  modifiee_le       timestamptz,
  photos            text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    pf.nom_agence,
    pf.telephone,
    an.id,
    bi.type,
    bi.quartier,
    bi.ville,
    an.loyer,
    an.caution_mois,
    an.avance_mois,
    an.chambres,
    an.douches,
    an.equipements,
    an.disponible_le,
    an.description,
    an.modifiee_le,
    coalesce(
      (select array_agg(ph.chemin order by ph.ordre, ph.cree_le)
         from public.annonce_photos ph
        where ph.annonce_id = an.id and ph.user_id = an.user_id),
      '{}'::text[])
  from public.profils pf
  left join public.annonces an
    on an.user_id = pf.user_id
   and an.publiee
   and not exists (
         select 1 from public.baux bx
          where bx.bien_id = an.bien_id and bx.user_id = an.user_id and bx.fin is null)
  left join public.biens bi on bi.id = an.bien_id and bi.user_id = an.user_id
  where p_page is not null
    and char_length(p_page) between 4 and 70
    and pf.page_annonces = p_page
  order by an.disponible_le nulls first, an.modifiee_le desc;
$$;
revoke execute on function public.annonces_publiques(text) from public;
grant execute on function public.annonces_publiques(text) to anon, authenticated;
