-- ════════════════════════════════════════════════════════════════════
-- 0003 · Rapport propriétaire : un bien loué n'est jamais « vacant »
-- ════════════════════════════════════════════════════════════════════
-- Les échéances d'un mois sont créées quand l'agence ouvre « Ce mois-ci ».
-- Si le propriétaire ouvre son rapport avant, son bien loué apparaissait
-- « vacant ». Désormais : s'il y a un bail ce mois-là mais pas encore
-- d'échéance, on montre le loyer du bail et le statut calculé à partir de
-- sa date d'échéance (à venir, ou en retard si elle est passée).
-- « vacant » est réservé aux biens sans bail ce mois-là.
-- Mêmes garanties qu'en 0002 : SECURITY DEFINER, stable, search_path vide,
-- rien si le jeton fait moins de 32 caractères.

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
    coalesce(ec.montant_du, bx.loyer_mensuel),
    coalesce(pa.total, 0)::integer,
    case
      when bi.id is null then null
      when bx.id is null then 'vacant'
      when coalesce(pa.total, 0) >= coalesce(ec.montant_du, bx.loyer_mensuel) then 'payee'
      when coalesce(ec.date_limite, m.debut + (bx.jour_echeance - 1)) < current_date then 'en_retard'
      when coalesce(pa.nombre, 0) > 0 then 'partielle'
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
