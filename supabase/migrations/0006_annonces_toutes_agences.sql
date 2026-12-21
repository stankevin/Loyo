-- ════════════════════════════════════════════════════════════════════
-- 0006 · Annonces : une page publique qui regroupe toutes les agences
-- ════════════════════════════════════════════════════════════════════
-- /annonces liste les logements disponibles de toutes les agences, avec
-- des filtres (quartier, type, loyer maximum). Mêmes règles qu'en 0005 :
-- seulement des annonces publiées, d'un bien sans bail en cours, d'une
-- agence qui a une page publique ; jamais le nom interne du bien, ni
-- l'adresse, ni le propriétaire.

create or replace function public.annonces_toutes_agences(
  p_quartier   text default null,
  p_type       text default null,
  p_loyer_max  integer default null
)
returns table (
  agence_nom        text,
  agence_telephone  text,
  agence_page       text,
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
    pf.page_annonces,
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
  from public.annonces an
  join public.profils pf on pf.user_id = an.user_id and pf.page_annonces is not null
  join public.biens bi   on bi.id = an.bien_id and bi.user_id = an.user_id
  where an.publiee
    and not exists (
          select 1 from public.baux bx
           where bx.bien_id = an.bien_id and bx.user_id = an.user_id and bx.fin is null)
    and (p_quartier is null or lower(bi.quartier) = lower(left(p_quartier, 60)))
    and (p_type is null or bi.type = p_type)
    and (p_loyer_max is null or an.loyer <= p_loyer_max)
  order by an.disponible_le nulls first, an.modifiee_le desc
  limit 60;
$$;
revoke execute on function public.annonces_toutes_agences(text, text, integer) from public;
grant execute on function public.annonces_toutes_agences(text, text, integer) to anon, authenticated;

-- Les quartiers où il y a au moins un logement en ligne (pour le filtre).
create or replace function public.quartiers_annonces()
returns table (quartier text, nombre integer)
language sql
stable
security definer
set search_path = ''
as $$
  select min(bi.quartier), count(*)::integer
  from public.annonces an
  join public.profils pf on pf.user_id = an.user_id and pf.page_annonces is not null
  join public.biens bi   on bi.id = an.bien_id and bi.user_id = an.user_id
  where an.publiee
    and not exists (
          select 1 from public.baux bx
           where bx.bien_id = an.bien_id and bx.user_id = an.user_id and bx.fin is null)
  group by lower(bi.quartier)
  order by min(bi.quartier);
$$;
revoke execute on function public.quartiers_annonces() from public;
grant execute on function public.quartiers_annonces() to anon, authenticated;
