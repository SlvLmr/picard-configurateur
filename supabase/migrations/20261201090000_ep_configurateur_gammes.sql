-- Configurateur : gammes techniques (règles, nomenclature, panneaux) importées depuis le fichier de référence.
-- Structure seule : le contenu est chargé par import, il ne figure pas dans le dépôt.
create table if not exists public.ep_cfg_gammes (
  id text primary key,
  nom text not null,
  version text,
  donnees jsonb not null,
  importe_le timestamptz not null default now()
);
comment on table public.ep_cfg_gammes is 'Espace Pro : données techniques des gammes du configurateur (importées, lecture seule côté application)';

alter table public.ep_cfg_gammes enable row level security;
revoke all on public.ep_cfg_gammes from anon;
revoke insert, update, delete on public.ep_cfg_gammes from authenticated;
grant select on public.ep_cfg_gammes to authenticated;

-- Lecture réservée aux utilisateurs qui ont accès au configurateur
create policy ep_cfg_gammes_lecture on public.ep_cfg_gammes for select to authenticated
  using ('configurateur' = any (public.ep_modules_autorises()));
