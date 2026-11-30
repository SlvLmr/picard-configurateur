-- Données de démonstration : remplissage des rubriques existantes de l'Espace Pro.
-- Uniquement des tables ep_*, aucun compte créé, aucune ligne existante modifiée.
-- Les lignes portent demo = true quand la colonne existe ; sinon elles sont repérables par leurs identifiants fixes (préfixe d0000000).

-- ───────── Planning des tournées : visites planifiées sur les trois prochaines semaines ─────────
with jours as (
  select d::date as jour, row_number() over (order by d) as n
  from generate_series(current_date, current_date + 20, interval '1 day') d
  where extract(isodow from d) < 6
),
creneaux as (
  select * from (values (1, time '09:00', 'visite'), (2, time '11:00', 'appel'), (3, time '14:30', 'visite'), (4, time '16:30', 'visite')) as c(k, heure, type)
),
comptes as (
  select id, commercial_id, raison_sociale, row_number() over (order by raison_sociale) as r, count(*) over () as total
  from public.ep_comptes where actif and commercial_id is not null
),
objets as (
  select array[
    'Présentation de la gamme Altitude 2027',
    'Point sur les leads en cours et les devis à relancer',
    'Mise en place du kit Mois de la sécurité',
    'Bilan annuel et objectifs 2027',
    'Formation pose blindage sur chantier',
    'Suivi d’une demande SAV et visite showroom',
    'Préparation de l’opération remboursement hiver',
    'Découverte d’un nouveau point de vente'
  ] as o
)
insert into public.ep_activites (compte_id, commercial_id, type, date_prevue, objet, statut, demo)
select c.id, c.commercial_id, cr.type,
       (j.jour + cr.heure) at time zone 'Europe/Paris',
       (select o[1 + ((j.n * 4 + cr.k) % array_length(o, 1))] from objets),
       'planifiee', true
from jours j
cross join creneaux cr
join comptes c on c.r = 1 + ((j.n * 17 + cr.k * 5) % c.total)
where not (cr.k = 4 and j.n % 2 = 0);

-- ───────── Opérations nationales : une offre en cours, une permanente, une archivée ─────────
insert into public.ep_animations (id, type, titre, accroche, description, conditions, debut, fin, montant, points, produits, niveaux, publie, demo) values
  ('d0000000-0000-4000-a000-000000000001', 'remboursement', 'Offre de fin d’année : 100 € remboursés',
   'Pour toute pose d’une porte blindée Elite avant le 31 décembre.',
   'Déposez la facture de pose et le bon de commande : Picard rembourse 100 € à votre client final, et vous gagnez 200 points.',
   'Pose réalisée entre le 1er novembre et le 31 décembre 2026. Facture à déposer avant le 15 janvier 2027.',
   '2026-11-01', '2026-12-31', 100, 200, 'Porte blindée Elite, Bloc-porte A2P BP2', '{}', true, true),
  ('d0000000-0000-4000-a000-000000000002', 'offre', 'Kit showroom offert',
   'Un présentoir et un kakémono offerts pour toute commande de 5 blocs-portes.',
   'Valorisez votre showroom aux couleurs de Picard : kit livré avec votre commande.',
   'Offre réservée aux installateurs IAP, une fois par an.',
   '2026-06-01', null, null, 150, 'Bloc-porte A2P BP1, A2P BP2, A2P BP3', '{}', true, true),
  ('d0000000-0000-4000-a000-000000000003', 'remboursement', 'Opération rentrée sécurité',
   'Jusqu’à 80 € remboursés sur les cylindres haute sécurité.',
   'Opération terminée : merci pour votre participation.',
   'Achats réalisés en septembre et octobre 2026.',
   '2026-09-01', '2026-10-31', 80, 100, 'Cylindres Picard haute sécurité', '{}', true, true)
on conflict (id) do nothing;

with comptes as (
  select id, raison_sociale, row_number() over (order by ville, raison_sociale) as r from public.ep_comptes where actif
),
lignes as (
  select * from (values
    ('d0000000-0000-4000-a000-000000000001', 3, 'paye', 'FAC-26-1182', 'M. et Mme Lefèvre, Lyon', 100, 25),
    ('d0000000-0000-4000-a000-000000000001', 8, 'valide', 'FAC-26-1207', 'Mme Garcia, Bordeaux', 100, 18),
    ('d0000000-0000-4000-a000-000000000001', 12, 'depose', 'FAC-26-1231', 'M. Rousseau, Nantes', 100, 6),
    ('d0000000-0000-4000-a000-000000000001', 19, 'depose', 'FAC-26-1240', 'SCI Les Tilleuls, Lille', 100, 3),
    ('d0000000-0000-4000-a000-000000000001', 27, 'inscrit', null, null, null, 2),
    ('d0000000-0000-4000-a000-000000000001', 33, 'refuse', 'FAC-26-1199', 'M. Petit, Rennes', 100, 12),
    ('d0000000-0000-4000-a000-000000000002', 5, 'valide', 'BC-26-0412', 'Showroom Toulouse', null, 60),
    ('d0000000-0000-4000-a000-000000000002', 14, 'paye', 'BC-26-0388', 'Showroom Marseille', null, 95),
    ('d0000000-0000-4000-a000-000000000002', 41, 'inscrit', null, null, null, 9),
    ('d0000000-0000-4000-a000-000000000003', 7, 'paye', 'FAC-26-0951', 'Mme Bernard, Nice', 80, 70),
    ('d0000000-0000-4000-a000-000000000003', 22, 'paye', 'FAC-26-0977', 'M. Moreau, Strasbourg', 80, 64),
    ('d0000000-0000-4000-a000-000000000003', 36, 'paye', 'FAC-26-1003', 'Mme Fontaine, Grenoble', 80, 52)
  ) as l(animation, rang, statut, reference, client_final, montant, il_y_a)
)
insert into public.ep_animation_participations (animation_id, compte_id, statut, reference, client_final, montant, motif, cree_le)
select l.animation::uuid, c.id, l.statut, l.reference, l.client_final, l.montant,
       case when l.statut = 'refuse' then 'Facture antérieure à la période de l’offre' end,
       now() - make_interval(days => l.il_y_a)
from lignes l join comptes c on c.r = l.rang;

with comptes as (select id, row_number() over (order by raison_sociale desc) as r from public.ep_comptes where actif),
parrain as (select id from public.ep_animations where type = 'parrainage' order by debut limit 1),
lignes as (
  select * from (values (2, 'Serrurerie Martin', 'contact@serrurerie-martin.fr', 'recompense', 40), (6, 'Fermetures du Lac', 'bonjour@fermetures-lac.fr', 'inscrit', 21), (11, 'Atelier Clé d’Or', null, 'invite', 4), (15, 'Menuiserie Vasseur', 'vasseur.menuiserie@gmail.com', 'inscrit', 15)) as l(rang, nom, email, statut, il_y_a)
)
insert into public.ep_parrainages (animation_id, compte_id, filleul_nom, filleul_email, statut, cree_le)
select (select id from parrain), c.id, l.nom, l.email, l.statut, now() - make_interval(days => l.il_y_a)
from lignes l join comptes c on c.r = l.rang
where exists (select 1 from parrain);

-- ───────── Boutique : commandes récentes, tous statuts ─────────
with comptes as (select id, commercial_id, row_number() over (order by raison_sociale) as r from public.ep_comptes where actif),
cmd as (
  select * from (values
    ('d0000000-0000-4000-b000-000000000001', 'BTQ-2026-0141', 4, 'points', 'livree', 89, 1780, 1780, 0, 0, 34),
    ('d0000000-0000-4000-b000-000000000002', 'BTQ-2026-0148', 9, 'mixte', 'expediee', 245, 4900, 3000, 95, 0, 12),
    ('d0000000-0000-4000-b000-000000000003', 'BTQ-2026-0152', 16, 'enveloppe', 'a_valider', 640, 12800, 0, 0, 640, 2),
    ('d0000000-0000-4000-b000-000000000004', 'BTQ-2026-0153', 23, 'points', 'validee', 54, 1080, 1080, 0, 0, 5),
    ('d0000000-0000-4000-b000-000000000005', 'BTQ-2026-0155', 30, 'cb', 'livree', 129, 2580, 0, 129, 0, 21),
    ('d0000000-0000-4000-b000-000000000006', 'BTQ-2026-0157', 38, 'enveloppe', 'expediee', 210, 4200, 0, 0, 210, 9),
    ('d0000000-0000-4000-b000-000000000007', 'BTQ-2026-0160', 45, 'points', 'livree', 36, 720, 720, 0, 0, 27),
    ('d0000000-0000-4000-b000-000000000008', 'BTQ-2026-0162', 52, 'enveloppe', 'a_valider', 415, 8300, 0, 0, 415, 1)
  ) as x(id, reference, rang, mode, statut, total_euros, total_points, points_utilises, montant_cb, montant_enveloppe, il_y_a)
)
insert into public.ep_commandes (id, reference, compte_id, commercial_id, mode, statut, total_euros, total_points, points_utilises, montant_cb, montant_enveloppe, cree_le)
select x.id::uuid, x.reference, c.id, case when x.mode = 'enveloppe' then c.commercial_id end,
       x.mode::public.ep_mode_paiement, x.statut::public.ep_commande_statut, x.total_euros, x.total_points, x.points_utilises, x.montant_cb, x.montant_enveloppe,
       now() - make_interval(days => x.il_y_a)
from cmd x join comptes c on c.r = x.rang
on conflict do nothing;

with p as (select id, nom, prix_euros, prix_points from public.ep_produits),
l as (
  select * from (values
    ('d0000000-0000-4000-b000-000000000001', 'Polo technicien', 'L', 2), ('d0000000-0000-4000-b000-000000000001', 'Mug isotherme', null, 1),
    ('d0000000-0000-4000-b000-000000000002', 'Veste softshell', 'XL', 2), ('d0000000-0000-4000-b000-000000000002', 'Casquette brodée', null, 3),
    ('d0000000-0000-4000-b000-000000000003', 'Présentoir showroom', null, 1), ('d0000000-0000-4000-b000-000000000003', 'Kakémono roll-up', null, 2),
    ('d0000000-0000-4000-b000-000000000004', 'Carnet de chantier', null, 6),
    ('d0000000-0000-4000-b000-000000000005', 'Coffret outils de pose', null, 1),
    ('d0000000-0000-4000-b000-000000000006', 'Adhésif vitrine', null, 3), ('d0000000-0000-4000-b000-000000000006', 'Kakémono roll-up', null, 1),
    ('d0000000-0000-4000-b000-000000000007', 'Porte-clés métal', null, 12),
    ('d0000000-0000-4000-b000-000000000008', 'Tablette de démonstration', null, 1)
  ) as v(commande, produit, variante, quantite)
)
insert into public.ep_commande_lignes (commande_id, produit_id, variante, quantite, prix_euros_unitaire, prix_points_unitaire)
select l.commande::uuid, p.id, l.variante, l.quantite, p.prix_euros, p.prix_points
from l join p on p.nom = l.produit
where exists (select 1 from public.ep_commandes c where c.id = l.commande::uuid);

-- ───────── Campagnes e-mail : deux envoyées, une en préparation ─────────
insert into public.ep_newsletters (id, objet, preheader, blocs, cible, roles, niveaux, statut, nb_destinataires, envoyee_le, cree_le, maj_le) values
  ('d0000000-0000-4000-c000-000000000001', 'Les nouvelles Picard de novembre', 'Catalogue 2027, offre de fin d’année et salons à venir',
   '[{"type":"titre","texte":"Les nouvelles Picard de novembre"},{"type":"texte","texte":"Bonjour,\nVoici l’essentiel du mois pour le réseau Picard Serrures."},{"type":"actualite","titre":"Catalogue 2027 disponible","contenu":"Le nouveau catalogue est en ligne dans la Médiathèque, avec les tarifs applicables au 1er janvier.","lien":"/mediatheque"},{"type":"animation","titre":"Offre de fin d’année : 100 € remboursés","accroche":"Pour toute pose d’une porte blindée Elite avant le 31 décembre.","lien":"/animations"},{"type":"evenement","titre":"Batibouw","date":"12 au 21 février 2027","lieu":"Bruxelles"},{"type":"bouton","libelle":"Ouvrir l’Espace Pro","url":"/accueil"}]'::jsonb,
   'clients', '{client_gerant,client_equipe}', '{}', 'envoyee', 148, now() - interval '9 days', now() - interval '11 days', now() - interval '9 days'),
  ('d0000000-0000-4000-c000-000000000002', 'Mois de la sécurité : préparez-vous', 'Kits de communication et formations disponibles',
   '[{"type":"titre","texte":"Mois de la sécurité"},{"type":"texte","texte":"En mars, Picard accompagne le réseau avec une campagne nationale. Commandez votre kit dès maintenant."},{"type":"actualite","titre":"Kit de communication","contenu":"Affiches, adhésifs vitrine et visuels pour vos réseaux sociaux.","lien":"/marketing"},{"type":"bouton","libelle":"Commander mon kit","url":"/marketing"}]'::jsonb,
   'tous', '{}', '{}', 'envoyee', 163, now() - interval '32 days', now() - interval '34 days', now() - interval '32 days'),
  ('d0000000-0000-4000-c000-000000000003', 'Bonne année 2027 avec Picard', 'Les temps forts de l’année à venir',
   '[{"type":"titre","texte":"Bonne année 2027"},{"type":"texte","texte":"Toute l’équipe Picard Serrures vous souhaite une excellente année."},{"type":"evenement","titre":"Franchise Expo","date":"13 au 15 mars 2027","lieu":"Paris"}]'::jsonb,
   'tous', '{}', '{}', 'brouillon', null, null, now() - interval '1 day', now() - interval '1 day')
on conflict (id) do nothing;

-- ───────── Enquêtes et sondages : une enquête ouverte, une close ─────────
insert into public.ep_questionnaires (id, titre, description, questions, cible, roles, niveaux, statut, ouvert_le, clos_le, cree_le, maj_le) values
  ('d0000000-0000-4000-d000-000000000001', 'Votre avis sur l’Espace Pro', 'Trois minutes pour nous aider à améliorer votre outil.',
   '[{"id":"q1","type":"nps","libelle":"Recommanderiez-vous l’Espace Pro à un confrère ?","options":[],"obligatoire":true},{"id":"q2","type":"note","libelle":"Votre satisfaction sur les leads reçus","options":[],"obligatoire":true},{"id":"q3","type":"choix_multiple","libelle":"Quelles rubriques utilisez-vous le plus ?","options":["Leads","Médiathèque","Configurateur","SAV","Boutique"],"obligatoire":false},{"id":"q4","type":"texte","libelle":"Une suggestion ?","options":[],"obligatoire":false}]'::jsonb,
   'clients', '{client_gerant,client_equipe}', '{}', 'ouvert', now() - interval '6 days', null, now() - interval '7 days', now() - interval '6 days'),
  ('d0000000-0000-4000-d000-000000000002', 'Satisfaction SAV 2026', 'Votre expérience du service après-vente cette année.',
   '[{"id":"q1","type":"note","libelle":"Rapidité de prise en charge","options":[],"obligatoire":true},{"id":"q2","type":"note","libelle":"Qualité des réponses techniques","options":[],"obligatoire":true},{"id":"q3","type":"choix","libelle":"Votre demande a-t-elle été résolue ?","options":["Oui, du premier coup","Oui, après plusieurs échanges","Non"],"obligatoire":true},{"id":"q4","type":"texte","libelle":"Un commentaire ?","options":[],"obligatoire":false}]'::jsonb,
   'clients', '{client_gerant,client_equipe}', '{}', 'clos', now() - interval '60 days', now() - interval '15 days', now() - interval '62 days', now() - interval '15 days')
on conflict (id) do nothing;

-- ───────── Métriques & Analytics : douze mois de mesures ─────────
with mois as (
  select (date_trunc('month', current_date) - make_interval(months => k))::date as mois, 11 - k as i
  from generate_series(0, 11) k
),
base as (
  select * from (values
    ('ads', 'budget', 2600, 40), ('ads', 'impressions', 182000, 2400), ('ads', 'clics', 4300, 95), ('ads', 'conversions', 118, 4),
    ('site', 'visites', 21500, 520), ('site', 'visiteurs', 16200, 410), ('site', 'demandes', 245, 9), ('site', 'rebond', 52, -0.6),
    ('seo', 'clics', 7400, 260), ('seo', 'impressions', 236000, 7200), ('seo', 'position', 14.8, -0.45), ('seo', 'top10', 38, 2.2),
    ('geo', 'requetes', 40, 0), ('geo', 'citations', 6, 0.9), ('geo', 'part_voix', 9, 1.1)
  ) as b(canal, indicateur, depart, pente)
)
insert into public.ep_digital_mesures (mois, canal, indicateur, valeur)
select m.mois, b.canal, b.indicateur,
       round((b.depart + b.pente * m.i) * (1 + 0.06 * sin(m.i * 1.7 + length(b.indicateur)))::numeric, case when b.indicateur in ('position', 'rebond', 'part_voix') then 1 else 0 end)
from mois m cross join base b
on conflict do nothing;

-- ───────── Leads : enquêtes de satisfaction des leads signés ─────────
with signes as (
  select id, compte_id, row_number() over (order by recu_le) as r from public.ep_leads where statut = 'signe'
)
insert into public.ep_lead_enquetes (lead_id, cible, compte_id, envoyee_le, repondue_le, note, commentaire)
select s.id, c.cible, case when c.cible = 'installateur' then s.compte_id end,
       now() - make_interval(days => 10 + s.r::integer), now() - make_interval(days => 8 + s.r::integer),
       (array[10, 9, 9, 8, 10, 7, 9, 10, 6, 9, 8, 10])[1 + ((s.r::integer + length(c.cible)) % 12)],
       (array['Pose impeccable, installateur très professionnel.', 'Très bon suivi du début à la fin.', 'Délai un peu long mais résultat parfait.', 'Je recommande sans hésiter.', null, 'Contact rapide après la demande.'])[1 + (s.r::integer % 6)]
from signes s cross join (values ('client'), ('installateur')) as c(cible)
on conflict (lead_id, cible) do nothing;
