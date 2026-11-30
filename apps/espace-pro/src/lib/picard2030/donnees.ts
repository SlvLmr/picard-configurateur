/**
 * Plan Picard 2030 : rubriques, thèmes et actions.
 * Repris du suivi Picard 2030 (mise à jour du 2026-10-15), en lecture seule.
 */
import type { Plan } from "./calculs";

export const PLAN_PICARD_2030: Plan = {
  "majLe": "2026-10-15",
  "debutPlan": 2026,
  "finPlan": 2030,
  "rubriques": [
    {
      "id": "commerce",
      "nom": "Commerce",
      "exemple": false
    },
    {
      "id": "production",
      "nom": "Production",
      "exemple": true
    }
  ],
  "themes": [
    {
      "id": "c-recrutement",
      "rubrique": "commerce",
      "nom": "Plan de recrutement",
      "responsable": "",
      "note": "Ouverture de 3 nouveaux postes : IDF Est (fenêtriers), Centre-Ouest (serruriers), Ouest (serruriers). Secteur Nord en arbitrage pour fin 2027.",
      "actions": [
        {
          "nom": "Cartographie sectorielle",
          "debut": "2026-09-01",
          "fin": "2026-09-30",
          "avancement": 100,
          "note": "À confirmer : considérée comme faite, les 3 secteurs étant identifiés.",
          "estimee": true
        },
        {
          "nom": "Processus de recrutement des 3 nouveaux postes",
          "debut": "2026-09-01",
          "fin": "2026-12-31",
          "avancement": 40,
          "note": "IDF Est (fenêtriers), Centre-Ouest (serruriers), Ouest (serruriers). Avancement estimé, à confirmer.",
          "estimee": true
        },
        {
          "nom": "Construction du parcours d'intégration",
          "debut": "2026-10-14",
          "fin": "2026-11-30",
          "avancement": 0,
          "note": "",
          "estimee": false
        },
        {
          "nom": "Passation (mode opératoire)",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Parcours départ à la retraite",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Secteur Nord : arbitrage",
          "debut": "2027-12-31",
          "fin": "2027-12-31",
          "avancement": 0,
          "note": "Jalon : décision sur l'ouverture du secteur Nord.",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-organisation",
      "rubrique": "commerce",
      "nom": "Organisation générale",
      "responsable": "",
      "note": "Nouveaux secteurs, outils de suivi, rémunération et animation de la force commerciale.",
      "actions": [
        {
          "nom": "Séminaire stratégique Picard 2030 : lancement",
          "debut": "2027-01-04",
          "fin": "2027-01-04",
          "avancement": 0,
          "note": "Jalon de départ de Picard 2030. Pendant la réunion commerciale, semaine du 4 au 8 janvier 2027.",
          "estimee": true
        },
        {
          "nom": "Présentation individuelle des nouveaux secteurs",
          "debut": "2026-10-01",
          "fin": "2026-11-15",
          "avancement": 70,
          "note": "Avancement noté à 70 % au 14/10.",
          "estimee": false
        },
        {
          "nom": "Création d'un support de suivi (tous segments)",
          "debut": "2026-10-01",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "Initialement prévu pour Hall & Tech, étendu à tous les segments.",
          "estimee": true
        },
        {
          "nom": "Nouvelle grille de rémunération / objectifs",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Réunion commerciale : présentation des objectifs individuels",
          "debut": "2027-01-04",
          "fin": "2027-01-08",
          "avancement": 0,
          "note": "Semaine du 4 au 8 janvier 2027. Sessions : séminaire, Lyon, Marseille, Paris (Eliot).",
          "estimee": false
        },
        {
          "nom": "Animation de la force commerciale",
          "debut": "2027-01-01",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Passation des secteurs",
          "debut": "2026-11-16",
          "fin": "2027-03-31",
          "avancement": 0,
          "note": "Jusqu'à fin mars 2027.",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-iap",
      "rubrique": "commerce",
      "nom": "Refonte du programme IAP",
      "responsable": "",
      "note": "Refonte complète du programme IAP pour Picard 2030. Échéance : fin 2026.",
      "actions": [
        {
          "nom": "Groupe de travail Storistes : RDV cabinet externe",
          "debut": "2026-10-19",
          "fin": "2026-10-19",
          "avancement": 0,
          "note": "Jalon. À confirmer : rattachement au programme IAP.",
          "estimee": false
        },
        {
          "nom": "Définir le modèle de partenariat IAP Picard 2030",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Confirmer la nouvelle charte IAP (showroom enseigne)",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Refonte du contrat IAP (engagements, réciprocité)",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Refonte de la politique tarifaire & BFA",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Construire le parcours de performance IAP",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Construire le plan de recrutement / zones Picard 2030",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Construire le parcours d'intégration IAP",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Définir le modèle ambassadeurs / parrainage",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Définir et construire un comité stratégique IAP",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Plan marketing opérationnel IAP",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-mkt-produits",
      "rubrique": "commerce",
      "nom": "Marketing produits",
      "responsable": "",
      "note": "Serrures (CP : Laurent Guillard), portes palières (cabinet externe, avec Eliot), Hall & Tech (chef produit : Christophe Kuti).",
      "actions": [
        {
          "nom": "Serrures : plan d'action gammes serrures et cylindres",
          "debut": "2026-10-09",
          "fin": "2026-10-09",
          "avancement": 100,
          "note": "Jalon du 09/10. CP Serrures : Laurent Guillard.",
          "estimee": false
        },
        {
          "nom": "Réunion cylindre Flexy",
          "debut": "2026-10-22",
          "fin": "2026-10-22",
          "avancement": 0,
          "note": "Jalon. Cylindre Nord A2P 3*.",
          "estimee": false
        },
        {
          "nom": "Serrures : rationalisation des gammes Ermétis, P10 et P30",
          "debut": "2026-10-22",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "Lancée le 22/10, livrable fin décembre. CP Serrures : Laurent Guillard.",
          "estimee": true
        },
        {
          "nom": "Portes palières : cabinet externe (avec Eliot)",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "En cours de discussion. Point d'attention : coordination avec Eliot.",
          "estimee": true
        },
        {
          "nom": "Hall & Tech : Christophe Kuti, chef produit",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-reflex-confort",
      "rubrique": "commerce",
      "nom": "Marketing produits, Reflet et Confort",
      "responsable": "",
      "note": "Thème rattaché à Marketing produits. Dates non précisées dans les notes : fin 2026 par défaut.",
      "actions": [
        {
          "nom": "Tarification",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Installation des prototypes chez 5 IAP",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "Portes test chez 5 Installateurs Agréés Picard (IAP), avec engagement de confidentialité.",
          "estimee": true
        },
        {
          "nom": "Tarification publique validée",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Ressources",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-mkt-operationnel",
      "rubrique": "commerce",
      "nom": "Marketing opérationnel",
      "responsable": "",
      "note": "Livrable : janvier 2027.",
      "actions": [
        {
          "nom": "Plan marketing des campagnes promo nationales",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Plan d'animation des réseaux",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-communication",
      "rubrique": "commerce",
      "nom": "Communication",
      "responsable": "",
      "note": "Livrable : janvier 2027. Inclut la newsletter bimensuelle Picard 2030.",
      "actions": [
        {
          "nom": "Campagnes TV nationales",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Campagnes digitales",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Salons",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Ressources",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Presse",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Communication interne",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "Site web, réseaux sociaux, newsletters. Suivi Picard 2030 (newsletter bimensuelle), guide des bonnes pratiques, événements internes.",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-service-client",
      "rubrique": "commerce",
      "nom": "Service client",
      "responsable": "",
      "note": "Livrable : janvier 2027.",
      "actions": [
        {
          "nom": "Groupe de travail : organisation service client / SAV",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Communication client SAV",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Gestion du SAV fenêtriers",
          "debut": "2026-10-14",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "Groupe de travail avec Régis Di Dia et Léo Gaday.",
          "estimee": true
        }
      ]
    },
    {
      "id": "c-eliot",
      "rubrique": "commerce",
      "nom": "Eliot",
      "responsable": "",
      "note": "Repositionnement d'Eliot : raison d'être, gamme, modèle, règles commerciales, puis développement national 2027-2028.",
      "actions": [
        {
          "nom": "Redéfinir la raison d'être d'Eliot",
          "debut": "2026-10-14",
          "fin": "2026-10-31",
          "avancement": 100,
          "note": "Coché ✓ dans les notes (échéance 31/10). À confirmer.",
          "estimee": false
        },
        {
          "nom": "Définir les segments de marché prioritaires",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Refonte de la gamme Eliot",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Construire le modèle Eliot",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Définir les règles commerciales de vente",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Plan de stabilisation IDF avec Sécuristes de France",
          "debut": "2026-10-14",
          "fin": "2026-12-31",
          "avancement": 0,
          "note": "Date non précisée : fin 2026 par défaut.",
          "estimee": true
        },
        {
          "nom": "Consolider le plan de croissance 2027",
          "debut": "2027-01-01",
          "fin": "2027-12-31",
          "avancement": 0,
          "note": "",
          "estimee": true
        },
        {
          "nom": "Construire le développement national",
          "debut": "2027-01-01",
          "fin": "2028-12-31",
          "avancement": 0,
          "note": "2027 à 2028.",
          "estimee": true
        }
      ]
    },
    {
      "id": "t-usine",
      "rubrique": "production",
      "nom": "Modernisation de l'usine",
      "responsable": "Direction industrielle",
      "note": "Nouvelle ligne d'usinage et automatisation de l'assemblage. Budget : 2,4 M€.",
      "debut": "2026-01-05",
      "fin": "2027-12-31",
      "actions": [
        {
          "nom": "Étude & cahier des charges",
          "debut": "2026-01-05",
          "fin": "2026-04-30",
          "avancement": 100,
          "note": "",
          "estimee": false
        },
        {
          "nom": "Appel d'offres fournisseurs",
          "debut": "2026-05-01",
          "fin": "2026-09-30",
          "avancement": 100,
          "note": "Fournisseur retenu le 30 septembre.",
          "estimee": false
        },
        {
          "nom": "Installation ligne",
          "debut": "2026-10-01",
          "fin": "2027-06-30",
          "avancement": 10,
          "note": "Génie civil démarré. Livraison machines prévue en février.",
          "estimee": false
        },
        {
          "nom": "Montée en cadence",
          "debut": "2027-07-01",
          "fin": "2027-12-31",
          "avancement": 0,
          "note": "",
          "estimee": false
        }
      ]
    },
    {
      "id": "t-erp",
      "rubrique": "production",
      "nom": "Système d'information (ERP)",
      "responsable": "DSI",
      "note": "Remplacement de l'ERP historique, reprise des données et formation des équipes.",
      "debut": "2026-02-01",
      "fin": "2027-02-28",
      "actions": [
        {
          "nom": "Cadrage",
          "debut": "2026-02-01",
          "fin": "2026-04-15",
          "avancement": 100,
          "note": "",
          "estimee": false
        },
        {
          "nom": "Paramétrage",
          "debut": "2026-04-16",
          "fin": "2026-10-31",
          "avancement": 55,
          "note": "Modules achats et stocks terminés ; production en cours.",
          "estimee": false
        },
        {
          "nom": "Recette & formation",
          "debut": "2026-11-01",
          "fin": "2027-01-31",
          "avancement": 0,
          "note": "",
          "estimee": false
        },
        {
          "nom": "Bascule",
          "debut": "2027-02-01",
          "fin": "2027-02-28",
          "avancement": 0,
          "note": "Décision Go / No-Go fin janvier.",
          "estimee": false
        }
      ]
    },
    {
      "id": "t-qualite",
      "rubrique": "production",
      "nom": "Qualité & environnement",
      "responsable": "Qualité / RSE",
      "note": "Démarche environnementale jusqu'à la certification ISO 14001.",
      "debut": "2027-01-01",
      "fin": "2028-11-30",
      "actions": [
        {
          "nom": "Analyse environnementale",
          "debut": "2027-01-01",
          "fin": "2027-06-30",
          "avancement": 0,
          "note": "",
          "estimee": false
        },
        {
          "nom": "Plan d'actions",
          "debut": "2027-07-01",
          "fin": "2028-06-30",
          "avancement": 0,
          "note": "",
          "estimee": false
        },
        {
          "nom": "Audit de certification",
          "debut": "2028-09-01",
          "fin": "2028-10-31",
          "avancement": 0,
          "note": "",
          "estimee": false
        },
        {
          "nom": "Certification ISO 14001",
          "debut": "2028-11-30",
          "fin": "2028-11-30",
          "avancement": 0,
          "note": "Jalon",
          "estimee": false
        }
      ]
    }
  ]
};
