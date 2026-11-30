"use client";

import {
  AppWindow,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  DoorClosed,
  DoorOpen,
  FileText,
  Info,
  KeyRound,
  LifeBuoy,
  LockKeyhole,
  Play,
  RotateCcw,
  Search,
  Stethoscope,
  Timer,
  TriangleAlert,
  Undo2,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KpiBand } from "@/components/ui/kpi";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Picto } from "@/components/ui/picto";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { FREQUENTES, PRODUITS, SOLUTIONS, STATS_DEPANNAGE, type Difficulte, type IconeProduit, type Produit, type Solution, type Symptome } from "@/lib/demo/assistance-technique";
import { ContactTechnique } from "./contact-technique";
import { DemandeSav, type Reponse } from "./demande-sav";

const ICONES: Record<IconeProduit, LucideIcon> = {
  blindee: DoorClosed,
  multipoints: LockKeyhole,
  cylindre: KeyRound,
  cremone: AppWindow,
  bloc: DoorOpen,
  ferme: Undo2,
};

const DIFFICULTE: Record<Difficulte, "success" | "warning" | "danger"> = { Facile: "success", Intermédiaire: "warning", Technicien: "danger" };
const ETAPES = ["Produit", "Symptôme", "Diagnostic", "Solution"] as const;

type Etat = { produit: Produit | null; symptome: Symptome | null; reponses: Reponse[]; solution: Solution | null };
const VIDE: Etat = { produit: null, symptome: null, reponses: [], solution: null };

/** Assistance technique : produit, symptôme, questions, puis solution pas à pas, avant de déclarer un SAV. */
export function AssistanceTechnique() {
  const toast = useToast();
  const [etat, setEtat] = useState<Etat>(VIDE);
  const [sav, setSav] = useState(false);
  const [contact, setContact] = useState(false);

  const etape = etat.solution ? 3 : etat.symptome ? 2 : etat.produit ? 1 : 0;

  const choisirSymptome = (produit: Produit, symptome: Symptome) => setEtat({ produit, symptome, reponses: [], solution: null });

  const repondre = (oui: boolean) => {
    const { symptome, reponses } = etat;
    if (!symptome) return;
    const q = symptome.questions[reponses.length];
    const suite = [...reponses, { question: q.texte, oui }];
    const cible = oui ? q.siOui : q.siNon;
    const fin = cible ?? (suite.length >= symptome.questions.length ? symptome.defaut : null);
    setEtat({ ...etat, reponses: suite, solution: fin ? SOLUTIONS[fin] : null });
  };

  const retour = () => {
    if (etat.solution) {
      // Revenir à la dernière question répondue
      setEtat({ ...etat, solution: null, reponses: etat.reponses.slice(0, -1) });
    } else if (etat.symptome && etat.reponses.length) setEtat({ ...etat, reponses: etat.reponses.slice(0, -1) });
    else if (etat.symptome) setEtat({ ...etat, symptome: null });
    else setEtat(VIDE);
  };

  const allerA = (i: number) => {
    if (i === 0) setEtat(VIDE);
    if (i === 1 && etat.produit) setEtat({ produit: etat.produit, symptome: null, reponses: [], solution: null });
    if (i === 2 && etat.symptome) setEtat({ ...etat, reponses: [], solution: null });
  };

  return (
    <div className="flex flex-col gap-6">
      {etape > 0 ? (
        <div className="flex justify-end">
          <Button variant="ghost" onClick={() => setEtat(VIDE)}>
            <RotateCcw aria-hidden />
            Recommencer
          </Button>
        </div>
      ) : null}

      {etape === 0 ? (
        <Accueil onProduit={(p) => setEtat({ ...VIDE, produit: p })} onSymptome={choisirSymptome} />
      ) : (
        <div className="flex flex-col gap-6">
          <Stepper etape={etape} onAller={allerA} />
          <Resume etat={etat} />

          {etape === 1 && etat.produit ? <ChoixSymptome produit={etat.produit} onChoisir={(s) => choisirSymptome(etat.produit!, s)} /> : null}
          {etape === 2 && etat.symptome ? <QuestionCourante symptome={etat.symptome} reponses={etat.reponses} onRepondre={repondre} /> : null}
          {etape === 3 && etat.solution ? (
            <VueSolution
              solution={etat.solution}
              onRegle={() => {
                toast("Merci, le diagnostic est enregistré (démonstration)");
                setEtat(VIDE);
              }}
              onPersiste={() => (etat.solution?.difficulte === "Technicien" ? setSav(true) : setContact(true))}
              onFiche={() => toast(`Fiche ${etat.solution!.fiche.ref} ouverte (démonstration)`)}
            />
          ) : null}

          <div>
            <Button variant="ghost" onClick={retour}>
              <ChevronLeft aria-hidden />
              Retour
            </Button>
          </div>
        </div>
      )}

      {contact && etat.produit && etat.symptome ? (
        <ContactTechnique
          produit={etat.produit.nom}
          symptome={etat.symptome.titre}
          reponses={etat.reponses}
          solution={etat.solution?.titre ?? null}
          onSav={() => {
            setContact(false);
            setSav(true);
          }}
          onFermer={() => setContact(false)}
        />
      ) : null}
      {sav && etat.produit && etat.symptome ? (
        <DemandeSav produit={etat.produit.nom} symptome={etat.symptome.titre} reponses={etat.reponses} solution={etat.solution?.titre ?? null} onFermer={() => setSav(false)} />
      ) : null}
    </div>
  );
}

/* ───────── Accueil : recherche, produits, pannes fréquentes ───────── */
function Accueil({ onProduit, onSymptome }: { onProduit: (p: Produit) => void; onSymptome: (p: Produit, s: Symptome) => void }) {
  const [texte, setTexte] = useState("");
  const resultats = useMemo(() => {
    const t = texte.trim().toLowerCase();
    if (t.length < 2) return [];
    return PRODUITS.flatMap((p) => p.symptomes.map((s) => ({ p, s }))).filter(({ p, s }) => `${p.nom} ${s.titre} ${s.detail}`.toLowerCase().includes(t)).slice(0, 6);
  }, [texte]);

  return (
    <div className="flex flex-col gap-8">
      <KpiBand
        className="xl:grid-cols-3"
        items={[
          { label: "Pannes résolues sans SAV", value: STATS_DEPANNAGE.resolues, icon: CircleCheck, tone: "success", delta: { text: STATS_DEPANNAGE.evolution, sens: "up", bon: true }, note: "Ce mois-ci" },
          { label: "Temps moyen de résolution", value: STATS_DEPANNAGE.tempsMoyen, unit: "min", icon: Timer, tone: "accent", note: "Du diagnostic à la panne réglée" },
          { label: "Fiches et vidéos disponibles", value: STATS_DEPANNAGE.fiches, icon: FileText, tone: "cta", note: "Rédigées par le bureau d’études" },
        ]}
      />

      <section aria-label="Rechercher une panne" className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-4 top-4 size-5 text-text-3" />
        <input
          type="search"
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="Décrivez la panne : porte qui frotte, clé dure, poignée bloquée…"
          aria-label="Décrivez la panne"
          className="h-12 w-full rounded-lg border border-line-strong bg-surface pl-12 pr-4 text-base text-text shadow-card placeholder:text-text-3 focus:border-accent focus:outline-none"
        />
        {resultats.length ? (
          <ul className="mt-2 overflow-hidden rounded-lg border border-line bg-surface shadow-card">
            {resultats.map(({ p, s }) => (
              <li key={p.id + s.id} className="border-t border-line first:border-t-0">
                <button type="button" onClick={() => onSymptome(p, s)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-sunken">
                  <Picto icon={ICONES[p.icone]} tone="neutral" size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-text">{s.titre}</span>
                    <span className="block truncate text-sm text-text-2">{p.nom}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 text-text-3" />
                </button>
              </li>
            ))}
          </ul>
        ) : texte.trim().length >= 2 ? (
          <p className="mt-2 text-sm text-text-3">Aucune panne ne correspond. Choisissez le produit ci-dessous.</p>
        ) : null}
      </section>

      <section aria-labelledby="produits" className="flex flex-col gap-4">
        <h2 id="produits" className="font-display text-lg font-semibold text-text">
          Quel produit est concerné ?
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {PRODUITS.map((p) => {
            const Icone = ICONES[p.icone];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onProduit(p)}
                className="group flex items-center gap-4 rounded-lg border border-line bg-surface p-6 text-left shadow-card transition-colors hover:border-line-strong"
              >
                <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-nav text-cta transition-transform group-hover:scale-105">
                  <Icone aria-hidden className="size-8" strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base font-semibold text-text">{p.nom}</span>
                  <span className="mt-1 block text-sm text-text-2">{p.description}</span>
                  <span className="mt-2 block text-xs font-medium text-text-3">
                    {p.symptomes.length} pannes répertoriées
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-text-3 transition-transform group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </div>
      </section>

      <Panel>
        <PanelHeader title="Pannes les plus fréquentes" description="Les diagnostics les plus consultés par le réseau ce mois-ci" />
        <ul className="grid border-t border-line sm:grid-cols-2 xl:grid-cols-3">
          {FREQUENTES.map((f, i) => {
            const p = PRODUITS.find((x) => x.id === f.produit)!;
            const s = p.symptomes.find((x) => x.id === f.symptome)!;
            return (
              <li key={f.produit + f.symptome} className="border-b border-line sm:odd:border-r xl:border-r xl:[&:nth-child(3n)]:border-r-0">
                <button type="button" onClick={() => onSymptome(p, s)} className="flex h-full w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-sunken">
                  <span className="tabular grid size-8 shrink-0 place-items-center rounded-full bg-cta-soft text-sm font-bold text-cta-deep">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-text">{s.titre}</span>
                    <span className="block truncate text-sm text-text-2">
                      {p.nom}, {f.consultations} consultations
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}

/* ───────── Fil d'étapes ───────── */
function Stepper({ etape, onAller }: { etape: number; onAller: (i: number) => void }) {
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {ETAPES.map((nom, i) => {
        const fait = i < etape;
        const actif = i === etape;
        return (
          <li key={nom} className="flex items-center gap-2">
            <button
              type="button"
              disabled={!fait}
              onClick={() => onAller(i)}
              className={cn(
                "flex h-8 items-center gap-2 rounded-full pl-1 pr-3 text-sm font-medium transition-colors",
                actif && "bg-nav text-white",
                fait && "bg-success-soft text-success hover:text-text",
                !fait && !actif && "bg-sunken text-text-3",
              )}
            >
              <span className={cn("tabular grid size-6 place-items-center rounded-full text-xs font-bold", actif ? "bg-cta text-cta-text" : fait ? "bg-success text-white" : "bg-surface text-text-3")}>
                {fait ? <Check aria-hidden className="size-4" /> : i + 1}
              </span>
              {nom}
            </button>
            {i < ETAPES.length - 1 ? <ChevronRight aria-hidden className="size-4 text-text-3" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

/** Rappel des choix faits, au-dessus de l'étape en cours */
function Resume({ etat }: { etat: Etat }) {
  if (!etat.produit) return null;
  const Icone = ICONES[etat.produit.icone];
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-text-2">
      <span className="inline-flex items-center gap-2 font-semibold text-text">
        <Icone aria-hidden className="size-4 text-text-3" />
        {etat.produit.nom}
      </span>
      {etat.symptome ? (
        <>
          <ChevronRight aria-hidden className="size-4 text-text-3" />
          <span>{etat.symptome.titre}</span>
        </>
      ) : null}
    </div>
  );
}

/* ───────── Étape 2 : symptôme ───────── */
function ChoixSymptome({ produit, onChoisir }: { produit: Produit; onChoisir: (s: Symptome) => void }) {
  return (
    <section aria-labelledby="symptomes" className="flex flex-col gap-4">
      <h2 id="symptomes" className="font-display text-lg font-semibold text-text">
        Que constatez-vous ?
      </h2>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {produit.symptomes.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => onChoisir(s)} className="group flex h-full w-full items-start gap-4 rounded-lg border border-line bg-surface p-6 text-left shadow-card transition-colors hover:border-line-strong">
              <Picto icon={Stethoscope} tone="cta" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-text">{s.titre}</span>
                <span className="mt-1 block text-sm text-text-2">{s.detail}</span>
              </span>
              <ChevronRight aria-hidden className="mt-2 size-5 shrink-0 text-text-3 transition-transform group-hover:translate-x-0.5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Étape 3 : questions ───────── */
function QuestionCourante({ symptome, reponses, onRepondre }: { symptome: Symptome; reponses: Reponse[]; onRepondre: (oui: boolean) => void }) {
  const q = symptome.questions[reponses.length];
  if (!q) return null;
  const total = symptome.questions.length;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Panel className="p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-cta-deep">
            Question {reponses.length + 1} sur {total}
          </p>
          <div className="flex gap-1" aria-hidden>
            {symptome.questions.map((x, i) => (
              <span key={x.id} className={cn("h-2 w-8 rounded-full", i < reponses.length ? "bg-success" : i === reponses.length ? "bg-cta" : "bg-sunken")} />
            ))}
          </div>
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold text-text">{q.texte}</h2>
        {q.aide ? (
          <p className="mt-3 flex items-start gap-2 text-sm text-text-2">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            {q.aide}
          </p>
        ) : null}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <button type="button" onClick={() => onRepondre(true)} className="flex h-16 items-center justify-center gap-3 rounded-lg border border-line-strong bg-surface text-base font-semibold text-text transition-colors hover:border-success hover:bg-success-soft hover:text-success">
            <Check aria-hidden className="size-5" />
            Oui
          </button>
          <button type="button" onClick={() => onRepondre(false)} className="flex h-16 items-center justify-center gap-3 rounded-lg border border-line-strong bg-surface text-base font-semibold text-text transition-colors hover:border-danger hover:bg-danger-soft hover:text-danger">
            <X aria-hidden className="size-5" />
            Non
          </button>
        </div>
      </Panel>
      <Panel className="self-start">
        <PanelHeader title="Vos réponses" />
        {reponses.length ? (
          <ul>
            {reponses.map((r) => (
              <li key={r.question} className="flex items-start gap-3 border-t border-line px-6 py-4 text-sm">
                <Badge variant={r.oui ? "success" : "neutral"} className="mt-0.5">
                  {r.oui ? "Oui" : "Non"}
                </Badge>
                <span className="text-text-2">{r.question}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-t border-line px-6 py-6 text-sm text-text-3">Répondez aux questions : la solution adaptée s’affiche aussitôt.</p>
        )}
      </Panel>
    </div>
  );
}

/* ───────── Étape 4 : solution ───────── */
function VueSolution({ solution, onRegle, onPersiste, onFiche }: { solution: Solution; onRegle: () => void; onPersiste: () => void; onFiche: () => void }) {
  const technicien = solution.difficulte === "Technicien";
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Panel>
          <header className="flex items-start gap-4 px-6 pb-4 pt-6">
            <Picto icon={technicien ? LifeBuoy : Wrench} tone={technicien ? "danger" : "success"} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-success">{technicien ? "Diagnostic établi" : "Solution trouvée"}</p>
              <h2 className="font-display text-xl font-semibold text-text">{solution.titre}</h2>
              <p className="mt-1 text-base text-text-2">{solution.cause}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge variant="neutral">
                  <Clock aria-hidden />
                  {solution.duree}
                </Badge>
                <Badge variant={DIFFICULTE[solution.difficulte]}>{solution.difficulte}</Badge>
              </div>
            </div>
          </header>
          <ol className="flex flex-col gap-4 border-t border-line px-6 py-6">
            {solution.etapes.map((e, i) => (
              <li key={e} className="flex items-start gap-4">
                <span className="tabular grid size-8 shrink-0 place-items-center rounded-full bg-nav text-sm font-bold text-cta">{i + 1}</span>
                <p className="pt-1 text-base text-text">{e}</p>
              </li>
            ))}
          </ol>
          {solution.attention ? (
            <p className="mx-6 mb-6 flex items-start gap-3 rounded-md bg-warning-soft px-4 py-3 text-sm text-text">
              <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
              {solution.attention}
            </p>
          ) : null}
        </Panel>

        <div className="flex flex-col gap-6">
          <button type="button" onClick={onFiche} className="group relative block aspect-video overflow-hidden rounded-lg bg-nav text-left shadow-card" aria-label={`Lire la vidéo : ${solution.video.titre}`}>
            <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgb(227_169_43/0.35),transparent_55%)]" />
            <span aria-hidden className="absolute inset-0 grid place-items-center">
              <span className="grid size-16 place-items-center rounded-full bg-cta text-cta-text shadow-cta transition-transform group-hover:scale-105">
                <Play className="ml-1 size-6" fill="currentColor" />
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/60 to-transparent px-4 pb-3 pt-8 text-white">
              <span className="text-sm font-semibold">{solution.video.titre}</span>
              <span className="tabular shrink-0 text-xs text-white/80">{solution.video.duree}</span>
            </span>
          </button>

          <Panel className="flex items-center gap-4 p-6">
            <Picto icon={FileText} tone="accent" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-text">{solution.fiche.titre}</p>
              <p className="text-sm text-text-3">Fiche technique {solution.fiche.ref}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={onFiche}>
              Ouvrir
            </Button>
          </Panel>

          <Panel>
            <PanelHeader title="Outils nécessaires" />
            <ul className="flex flex-col gap-2 border-t border-line px-6 py-4">
              {solution.outils.map((o) => (
                <li key={o} className="flex items-center gap-3 text-sm text-text">
                  <Wrench aria-hidden className="size-4 text-text-3" />
                  {o}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <Panel className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold text-text">{technicien ? "Une intervention est nécessaire" : "Le problème est-il réglé ?"}</p>
          <p className="text-sm text-text-2">
            {technicien ? "La demande SAV est préparée avec tout votre diagnostic : le technicien arrive avec la bonne pièce." : "Sinon, le service technique Picard prend le relais avec votre diagnostic : téléphone, e-mail ou visio."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {technicien ? null : (
            <Button variant="primary" size="lg" onClick={onRegle}>
              <Check aria-hidden />
              Oui, c’est réglé
            </Button>
          )}
          <Button variant={technicien ? "primary" : "secondary"} size="lg" onClick={onPersiste}>
            <LifeBuoy aria-hidden />
            {technicien ? "Déclarer une demande SAV" : "Le problème persiste"}
          </Button>
        </div>
      </Panel>
    </div>
  );
}
