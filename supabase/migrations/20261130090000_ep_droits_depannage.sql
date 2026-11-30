-- Dépannage (Technique et commandes) : diagnostic guidé, ouvert au réseau et aux équipes techniques
insert into public.ep_droits (module, role, autorise, niveaux)
select 'depannage', r::public.ep_role, r <> 'repartiteur', '{}'
from unnest(array['admin', 'codir', 'chef_service', 'chef_marche', 'atc', 'repartiteur', 'client_gerant', 'client_equipe', 'sav', 'bureau_etudes', 'qualite']) as r
on conflict (module, role) do nothing;
