"use client";

import { Check, ChevronLeft, ChevronRight, CircleAlert, FolderOpen, Info, RotateCcw, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import {
  LIBELLES_CHAMPS,
  aOption,
  calculerCotes,
  configurationInitiale,
  controler,
  garnituresCompatibles,
  libelleBati,
  libelleGarniture,
  optionDisponible,
  optionGamme,
  poseChoisie,
  pourtoursEffectifs,
  referenceChoisie,
  serruresDisponibles,
  type Alerte,
  type ConfigPorte,
  type Etape,
  type IdOption,
} from "@/lib/configurateur/moteur/moteur";
import { LISTE_RAL_A_CONFIRMER, RAL_STANDARD } from "@/lib/configurateur/moteur/ral";
import type { Activite, FamillePanneau, Finition, Gamme, Garniture } from "@/lib/configurateur/moteur/types";
import { FichePorte } from "./fiche-porte";
import { MotifPanneau } from "../rendu/motif-panneau";
import { RenduPorte, type Vue } from "../rendu/rendu-porte";
import { ScenePorte } from "../rendu/scene-porte";

const ETAPES: { id: Etape; label: string }[] = [
  { id: "chantier", label: "Chantier" },
  { id: "pose", label: "Bâti et pose" },
  { id: "cotes", label: "Cotes" },
  { id: "sens", label: "Sens" },
  { id: "serrure", label: "Serrure" },
  { id: "garnitures", label: "Garnitures" },
  { id: "panneaux", label: "Panneaux et couleurs" },
  { id: "options", label: "Options" },
  { id: "recap", label: "Récapitulatif" },
];

const CLE_BROUILLON = "ep-configurateur-porte";

export type ContexteConfigurateur = { reference?: string; clientFinal?: string; lead?: { id: string; reference: string } | null };

export function ConfigurateurPorte({ gamme, activite, contexte }: { gamme: Gamme; activite: Activite | null; contexte: ContexteConfigurateur }) {
  const [c, setC] = useState<ConfigPorte>(() => ({ ...configurationInitiale(gamme), reference: contexte.reference ?? "", clientFinal: contexte.clientFinal ?? "" }));
  const [etape, setEtape] = useState(0);
  const [vue, setVue] = useState<Vue>("ext");
  const maj = (p: Partial<ConfigPorte>) => setC((x) => ({ ...x, ...p }));

  // Brouillon gardé dans le navigateur, sauf quand on arrive depuis un lead
  useEffect(() => {
    if (contexte.lead) return;
    try {
      const b = window.localStorage.getItem(CLE_BROUILLON);
      if (b) setC((x) => ({ ...x, ...(JSON.parse(b) as Partial<ConfigPorte>) }));
    } catch {
      /* navigation privée */
    }
  }, [contexte.lead]);
  useEffect(() => {
    try {
      window.localStorage.setItem(CLE_BROUILLON, JSON.stringify(c));
    } catch {
      /* rien à mémoriser */
    }
  }, [c]);

  const serrures = useMemo(() => serruresDisponibles(gamme, c.bati, activite), [gamme, c.bati, activite]);
  // La serrure doit rester compatible avec le bâti et le profil du client
  useEffect(() => {
    if (serrures.length && !serrures.some((s) => s.id === c.serrure)) setC((x) => ({ ...x, serrure: serrures[0].id }));
  }, [serrures, c.serrure]);

  const ref = referenceChoisie(gamme, c);
  const pose = poseChoisie(gamme, c);
  const cotes = useMemo(() => calculerCotes(gamme, c), [gamme, c]);
  const { alertes, manquants, a2p } = useMemo(() => controler(gamme, c, cotes), [gamme, c, cotes]);
  const garnisExt = useMemo(() => garnituresCompatibles(gamme, c, "ext"), [gamme, c]);
  const garnisInt = useMemo(() => garnituresCompatibles(gamme, c, "int"), [gamme, c]);

  // Une garniture qui n'est plus compatible est retirée
  useEffect(() => {
    if (c.garnitureExt && !garnisExt.some((x) => x.code === c.garnitureExt)) setC((x) => ({ ...x, garnitureExt: null }));
    if (c.garnitureInt && !garnisInt.some((x) => x.code === c.garnitureInt)) setC((x) => ({ ...x, garnitureInt: null }));
  }, [garnisExt, garnisInt, c.garnitureExt, c.garnitureInt]);

  const courante = ETAPES[etape].id;
  const parEtape = (id: Etape) => [...manquants, ...alertes].filter((a) => a.etape === id);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        editable={false}
        title="Configurateur"
        description={`${gamme.nom} : la porte se dessine à l'échelle au fil des choix. Les cotes de fabrication et la nomenclature sont calculées en direct.`}
        meta={contexte.lead ? <Badge variant="accent">Depuis le lead {contexte.lead.reference}</Badge> : null}
        actions={
          <>
            <Button variant="ghost" onClick={() => { setC({ ...configurationInitiale(gamme), reference: contexte.reference ?? "", clientFinal: contexte.clientFinal ?? "" }); setEtape(0); }}>
              <RotateCcw aria-hidden />
              Recommencer
            </Button>
            <ButtonLink href="/configurateur/mes-configurations" variant="secondary">
              <FolderOpen aria-hidden />
              Mes configurations
            </ButtonLink>
          </>
        }
      />

      <nav aria-label="Étapes" className="flex flex-wrap gap-2">
        {ETAPES.map((e, i) => {
          const n = parEtape(e.id).filter((a) => a.niveau === "attention").length;
          return (
            <button
              key={e.id}
              type="button"
              onClick={() => setEtape(i)}
              aria-current={i === etape ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                i === etape ? "border-text bg-text text-surface" : "border-line-strong bg-surface text-text-2 hover:text-text",
              )}
            >
              <span className="tabular text-xs opacity-60">{i + 1}</span>
              {e.label}
              {n ? <span className="size-2 rounded-full bg-warning" aria-label={`${n} point à vérifier`} /> : i < etape ? <Check className="size-4 text-success" aria-hidden /> : null}
            </button>
          );
        })}
      </nav>

      {courante === "recap" ? (
        <FichePorte gamme={gamme} c={c} cotes={cotes} alertes={alertes} manquants={manquants} a2p={a2p} onRetour={() => setEtape(etape - 1)} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          <Panel>
            <PanelHeader title={ETAPES[etape].label} description={DESCRIPTIONS[courante]} />
            <PanelBody className="flex flex-col gap-6">
              {courante === "chantier" && <EtapeChantier c={c} maj={maj} />}
              {courante === "pose" && <EtapePose gamme={gamme} c={c} maj={maj} />}
              {courante === "cotes" && <EtapeCotes gamme={gamme} c={c} maj={maj} cotes={cotes} />}
              {courante === "sens" && <EtapeSens c={c} maj={maj} />}
              {courante === "serrure" && <EtapeSerrure gamme={gamme} c={c} maj={maj} serrures={serrures} activite={activite} />}
              {courante === "garnitures" && <EtapeGarnitures c={c} maj={maj} ext={garnisExt} int={garnisInt} />}
              {courante === "panneaux" && <EtapePanneaux gamme={gamme} c={c} maj={maj} />}
              {courante === "options" && <EtapeOptions gamme={gamme} c={c} maj={maj} />}
              <Alertes liste={parEtape(courante)} />
              <div className="flex items-center justify-between border-t border-line pt-6">
                <Button variant="ghost" disabled={etape === 0} onClick={() => setEtape(etape - 1)}>
                  <ChevronLeft aria-hidden />
                  Précédent
                </Button>
                <Button variant="primary" onClick={() => setEtape(etape + 1)}>
                  {etape === ETAPES.length - 2 ? "Voir le récapitulatif" : "Continuer"}
                  <ChevronRight aria-hidden />
                </Button>
              </div>
            </PanelBody>
          </Panel>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            <ScenePorte outils={<Segmented label="Vue" size="sm" value={vue} onChange={setVue} options={[{ value: "ext", label: "Extérieur" }, { value: "int", label: "Intérieur" }]} />}>
              <RenduPorte gamme={gamme} c={c} cotes={cotes} vue={vue} pointsInteret className="h-full w-full" />
            </ScenePorte>
            <div className="rounded-lg border border-line bg-surface px-6 py-4 shadow-card">
              <p className="text-sm text-text-3">Référence</p>
              <p className="tabular font-semibold text-text">{ref?.code ?? "Aucune référence"}</p>
              <p className="mt-1 text-sm text-text-2">
                {libelleBati(c.bati)}, {pose?.label.toLowerCase() ?? "pose à choisir"}, ouverture {c.main}
                {cotes && Number.isFinite(cotes.LP) ? `, ${Math.round(cotes.LP)} par ${Math.round(cotes.HP)} mm` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {a2p ? <Badge variant="success">A2P</Badge> : <Badge variant="warning">Sans A2P</Badge>}
                {aOption(c, "coupe_feu") ? <Badge variant="accent">Coupe-feu</Badge> : null}
                <Badge variant="neutral">Tarif à venir</Badge>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

const DESCRIPTIONS: Record<Etape, string> = {
  chantier: "La référence du chantier figure sur la fiche et la commande.",
  pose: "Le type de bâti et de pose détermine les cotes à relever et les calculs de fabrication.",
  cotes: "Saisissez les cotes relevées : les cotes de fabrication sont recalculées à chaque frappe.",
  sens: "Ouverture en tirant, vue depuis l'extérieur.",
  serrure: "Seules les serrures proposées à votre profil sont listées.",
  garnitures: "Seules les garnitures compatibles avec la serrure et les options sont proposées.",
  panneaux: "Panneaux extérieur et intérieur indépendants, teinte du bâti.",
  options: "Les options indisponibles pour ce bâti ou cette pose sont signalées.",
  recap: "",
};

/* ───────── Briques d'interface ───────── */

function Tuile({ actif, onClick, titre, detail, disabled, children }: { actif: boolean; onClick: () => void; titre: string; detail?: string; disabled?: boolean; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={actif}
      className={cn(
        "flex flex-col items-start gap-1 rounded-lg border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        actif ? "border-text bg-sunken shadow-card" : "border-line bg-surface hover:border-line-strong",
      )}
    >
      {children}
      <span className="font-semibold text-text">{titre}</span>
      {detail ? <span className="text-sm text-text-2">{detail}</span> : null}
    </button>
  );
}

function Nombre({ id, label, value, onChange, hint, min, max }: { id: string; label: string; value: number | undefined; onChange: (n: number) => void; hint?: string; min?: number; max?: number }) {
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <Input id={id} type="number" inputMode="decimal" step="0.5" min={min} max={max} value={value ?? ""} onChange={(e) => onChange(Number(e.target.value.replace(",", ".")))} />
    </Field>
  );
}

function Case({ label, checked, onChange, detail, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; detail?: string; disabled?: boolean }) {
  return (
    <label className={cn("flex items-start gap-3 rounded-md border border-line px-4 py-3", disabled ? "opacity-50" : "cursor-pointer hover:border-line-strong")}>
      <input type="checkbox" className="mt-1 size-4 accent-[var(--text)]" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-sm font-medium text-text">{label}</span>
        {detail ? <span className="block text-sm text-text-3">{detail}</span> : null}
      </span>
    </label>
  );
}

function Alertes({ liste }: { liste: Alerte[] }) {
  if (!liste.length) return null;
  return (
    <ul className="flex flex-col gap-2">
      {liste.map((a) => (
        <li key={a.texte} className={cn("flex items-start gap-2 rounded-md px-4 py-3 text-sm", a.niveau === "attention" ? "bg-warning-soft text-warning" : "bg-accent-soft text-accent-strong")}>
          {a.niveau === "attention" ? <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <Info className="mt-0.5 size-4 shrink-0" aria-hidden />}
          {a.texte}
        </li>
      ))}
    </ul>
  );
}

type PropsEtape = { c: ConfigPorte; maj: (p: Partial<ConfigPorte>) => void };

/* ───────── Étapes ───────── */

function EtapeChantier({ c, maj }: PropsEtape) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Référence chantier" htmlFor="cfg-ref" hint="Obligatoire" className="sm:col-span-2">
        <Input id="cfg-ref" value={c.reference} onChange={(e) => maj({ reference: e.target.value })} placeholder="Dupont, 12 rue des Lilas, Lyon" />
      </Field>
      <Field label="Client final" htmlFor="cfg-client">
        <Input id="cfg-client" value={c.clientFinal} onChange={(e) => maj({ clientFinal: e.target.value })} />
      </Field>
      <Nombre id="cfg-qte" label="Quantité" value={c.quantite} min={1} onChange={(n) => maj({ quantite: Math.max(1, Math.round(n) || 1) })} />
    </div>
  );
}

function EtapePose({ gamme, c, maj }: PropsEtape & { gamme: Gamme }) {
  const poses = gamme.poses.filter((p) => p.bati === c.bati);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["reno", "tub"] as const).map((b) => (
          <Tuile key={b} actif={c.bati === b} titre={libelleBati(b)} detail={b === "reno" ? "Pose sur bâti existant ou en rénovation" : "Bâti tubulaire, pose en tunnel"} onClick={() => maj({ bati: b, pose: gamme.poses.find((p) => p.bati === b)?.id ?? c.pose })} />
        ))}
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-text">Type de pose</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {poses.map((p) => (
            <Tuile key={p.id} actif={c.pose === p.id} titre={p.label} detail={p.id} onClick={() => maj({ pose: p.id })} />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-text">Nature du support</p>
        <Segmented label="Nature du support" value={c.support} onChange={(v) => maj({ support: v })} options={[{ value: "bois", label: "Bois" }, { value: "metal", label: "Métal" }]} />
      </div>
    </>
  );
}

function EtapeCotes({ gamme, c, maj, cotes }: PropsEtape & { gamme: Gamme; cotes: ReturnType<typeof calculerCotes> }) {
  const pose = poseChoisie(gamme, c);
  if (!pose) return <p className="text-sm text-text-2">Choisissez d’abord un type de pose.</p>;
  const p = pourtoursEffectifs(pose, c);
  const fmt = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) ? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(n) : "–");
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {pose.champs.map((ch) => (
          <Nombre key={ch} id={`cfg-${ch}`} label={LIBELLES_CHAMPS[ch].label} hint={LIBELLES_CHAMPS[ch].aide} value={c.releve[ch]} onChange={(n) => maj({ releve: { ...c.releve, [ch]: n } })} />
        ))}
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-text">Pourtours (ailes de recouvrement)</p>
        {pose.pourtours.mode === "fixe" ? (
          <p className="text-sm text-text-2">Fixés par ce type de pose : serrure {p.pcs} mm, paumelles {p.pcp} mm, partie haute {p.pph} mm.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {(
              [
                ["pcs", "Côté serrure"],
                ["pcp", "Côté paumelles"],
                ["pph", "Partie haute"],
              ] as const
            ).map(([k, l]) => (
              <Nombre key={k} id={`cfg-${k}`} label={l} value={c.pourtours[k]} hint={`De ${pose.pourtours.mode === "saisie" ? pose.pourtours.min : ""} à ${pose.pourtours.mode === "saisie" ? pose.pourtours.max : ""} mm`} onChange={(n) => maj({ pourtours: { ...c.pourtours, [k]: n } })} />
            ))}
          </div>
        )}
      </div>
      <div className="rounded-lg bg-sunken p-4">
        <p className="mb-3 text-sm font-semibold text-text">Cotes de fabrication calculées</p>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
          {(
            [
              ["Largeur vantail", cotes?.LP],
              ["Hauteur vantail", cotes?.HP],
              ["Cote de passage", cotes?.CP],
              ["Feuillure", cotes?.F],
              ["Cochonnet", cotes?.C],
              ["Haut. cochonnet", cotes?.HC],
              ["Hors tout largeur", cotes?.LHT],
              ["Hors tout hauteur", cotes?.HHT],
            ] as const
          ).map(([l, v]) => (
            <div key={l}>
              <dt className="text-text-3">{l}</dt>
              <dd className="tabular font-semibold text-text">{fmt(v)} mm</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}

function EtapeSens({ c, maj }: PropsEtape) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(["gauche", "droite"] as const).map((m) => (
        <Tuile key={m} actif={c.main === m} titre={m === "gauche" ? "Gauche" : "Droite"} detail={`Paumelles à ${m}, vue de l'extérieur`} onClick={() => maj({ main: m })}>
          <svg viewBox="0 0 80 100" className="mb-2 h-16 w-14" aria-hidden>
            <rect x="8" y="6" width="64" height="88" rx="3" fill="var(--sunken)" stroke="var(--line-strong)" />
            {[22, 50, 78].map((y) => <rect key={y} x={m === "droite" ? 66 : 8} y={y - 5} width="6" height="10" rx="2" fill="var(--text-2)" />)}
            <rect x={m === "droite" ? 16 : 56} y="46" width="8" height="18" rx="3" fill="var(--text)" />
          </svg>
        </Tuile>
      ))}
    </div>
  );
}

function EtapeSerrure({ gamme, c, maj, serrures, activite }: PropsEtape & { gamme: Gamme; serrures: Gamme["serrures"]; activite: Activite | null }) {
  const ref = referenceChoisie(gamme, c);
  const s = gamme.serrures.find((x) => x.id === c.serrure);
  const variantes = ref?.mecanismes ?? [];
  return (
    <>
      <div className="grid gap-2 sm:grid-cols-2">
        {serrures.map((x) => (
          <Tuile key={x.id} actif={c.serrure === x.id} titre={x.label} detail={gamme.refs.find((r) => r.serrure === x.id && r.bati === c.bati)?.percage} onClick={() => maj({ serrure: x.id })} />
        ))}
      </div>
      {variantes.length > 1 ? (
        <div>
          <p className="mb-2 text-sm font-medium text-text">Version du mécanisme</p>
          <Segmented label="Version du mécanisme" value={c.mecanisme} onChange={(v) => maj({ mecanisme: v })} options={variantes.map((m) => ({ value: m.variante, label: m.variante === "dore" ? "Dorée" : m.variante === "bouton" ? "À bouton" : "Standard" }))} />
        </div>
      ) : null}
      {ref?.cylindres.length ? (
        <div>
          <p className="mb-2 text-sm font-medium text-text">Cylindre</p>
          <Segmented label="Cylindre" value={c.cylindre} onChange={(v) => maj({ cylindre: v })} options={[{ value: "double", label: "Double entrée" }, { value: "bouton", label: "À bouton" }]} />
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Nombre id="cfg-cles" label="Clés supplémentaires" value={c.clesSupp} min={0} onChange={(n) => maj({ clesSupp: Math.max(0, Math.round(n) || 0) })} />
        {s?.profil && (!activite || activite === "iap") ? (
          <Field label="Profil de clé" htmlFor="cfg-profil" hint="Réservé aux installateurs IAP">
            <Input id="cfg-profil" value={c.profilCle} onChange={(e) => maj({ profilCle: e.target.value })} />
          </Field>
        ) : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Case label="Option sur numéro de carte" checked={c.optionNumero} onChange={(v) => maj({ optionNumero: v })} disabled={!s?.numero} />
        <Case label="Option même variure" checked={c.memeVariure} onChange={(v) => maj({ memeVariure: v })} disabled={!s?.variure} />
      </div>
    </>
  );
}

const LIB_FIN: Record<Finition, string> = { chrome: "Chromé", laiton: "Laiton", chrome_mat: "Chromé mat" };
const PASTILLE: Record<Finition, string> = { chrome: "#c3c8ce", laiton: "#c9a24b", chrome_mat: "#a8adb3" };

function ListeGarnitures({ titre, liste, valeur, onChange }: { titre: string; liste: Garniture[]; valeur: string | null; onChange: (code: string) => void }) {
  const [forme, setForme] = useState<"toutes" | "rosace" | "plaque">("toutes");
  const vue = liste.filter((x) => forme === "toutes" || x.forme === forme);
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-text">{titre}</p>
        <Segmented label={`Forme ${titre}`} size="sm" value={forme} onChange={setForme} options={[{ value: "toutes", label: "Toutes" }, { value: "rosace", label: "Rosaces" }, { value: "plaque", label: "Plaques" }]} />
      </div>
      {vue.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {vue.map((x) => (
            <button
              key={x.code}
              type="button"
              aria-pressed={valeur === x.code}
              onClick={() => onChange(x.code)}
              className={cn("flex items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors", valeur === x.code ? "border-text bg-sunken" : "border-line hover:border-line-strong")}
            >
              <span aria-hidden className="size-6 shrink-0 rounded-full border border-line-strong" style={{ background: PASTILLE[x.finition] }} />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-text">{libelleGarniture(x)}</span>
                <span className="block truncate text-xs text-text-3">{LIB_FIN[x.finition]}</span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-text-3">Aucune garniture de cette forme pour la configuration choisie.</p>
      )}
    </div>
  );
}

function EtapeGarnitures({ c, maj, ext, int }: PropsEtape & { ext: Garniture[]; int: Garniture[] }) {
  return (
    <>
      <ListeGarnitures titre="Garniture extérieure" liste={ext} valeur={c.garnitureExt} onChange={(code) => maj({ garnitureExt: code })} />
      <ListeGarnitures titre="Garniture intérieure" liste={int} valeur={c.garnitureInt} onChange={(code) => maj({ garnitureInt: code })} />
      {aOption(c, "etb") ? <p className="text-sm text-text-3">Entrebâilleur choisi : seules les garnitures intérieures prévues pour l’entrebâilleur sont proposées.</p> : null}
    </>
  );
}

const FAMILLES: { id: FamillePanneau; label: string }[] = [
  { id: "melamine", label: "Mélaminé" },
  { id: "estampe", label: "Estampé" },
  { id: "contemporain", label: "Contemporain" },
  { id: "haussmannien", label: "Haussmannien" },
  { id: "alu", label: "Aluminium" },
  { id: "acier", label: "Acier" },
  { id: "pierre", label: "Pierre" },
];

function ChoixPanneau({ gamme, valeur, onChange, titre }: { gamme: Gamme; valeur: string | null; onChange: (code: string) => void; titre: string }) {
  const actuel = gamme.panneaux.find((p) => p.code === valeur);
  const [famille, setFamille] = useState<FamillePanneau>(actuel?.famille ?? "melamine");
  const [recherche, setRecherche] = useState("");
  const liste = gamme.panneaux
    .filter((p) => p.famille === famille && (!recherche || p.nom.toLowerCase().includes(recherche.toLowerCase())))
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-text">{titre}</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {FAMILLES.filter((f) => gamme.panneaux.some((p) => p.famille === f.id)).map((f) => (
          <button key={f.id} type="button" onClick={() => setFamille(f.id)} className={cn("rounded-full border px-3 py-1 text-sm", famille === f.id ? "border-text bg-text text-surface" : "border-line-strong text-text-2 hover:text-text")}>
            {f.label}
          </button>
        ))}
      </div>
      {liste.length > 12 || recherche ? <Input aria-label={`Rechercher un décor ${titre}`} placeholder="Rechercher un décor" value={recherche} onChange={(e) => setRecherche(e.target.value)} className="mb-3" /> : null}
      <div className="grid max-h-[420px] grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
        {liste.map((p) => (
          <button key={p.code} type="button" aria-pressed={valeur === p.code} onClick={() => onChange(p.code)} className={cn("flex flex-col gap-1 rounded-md border p-2 text-left", valeur === p.code ? "border-text bg-sunken" : "border-line hover:border-line-strong")}>
            <svg viewBox="0 0 200 360" className="aspect-[5/9] w-full rounded-sm" aria-hidden>
              <MotifPanneau x={0} y={0} w={200} h={360} panneau={p} />
            </svg>
            <span className="truncate text-xs font-medium text-text">{p.nom.charAt(0) + p.nom.slice(1).toLowerCase()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ChoixRal({ id, valeur, autre, onChange, onAutre }: { id: string; valeur: string; autre?: string; onChange: (code: string) => void; onAutre?: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {RAL_STANDARD.map((r) => (
          <button key={r.code} type="button" title={`RAL ${r.code}, ${r.nom}`} aria-label={`RAL ${r.code}, ${r.nom}`} aria-pressed={valeur === r.code} onClick={() => onChange(r.code)} className={cn("size-8 rounded-full border-2", valeur === r.code ? "border-text ring-2 ring-text ring-offset-2 ring-offset-surface" : "border-line-strong")} style={{ background: r.hex }} />
        ))}
        {onAutre ? (
          <button type="button" aria-pressed={valeur === "autre"} onClick={() => onChange("autre")} className={cn("rounded-full border px-3 text-sm", valeur === "autre" ? "border-text bg-text text-surface" : "border-line-strong text-text-2")}>
            Autre RAL
          </button>
        ) : null}
      </div>
      {valeur === "autre" && onAutre ? (
        <Field label="Code RAL souhaité" htmlFor={id} hint="Plus-value autre teinte">
          <Input id={id} value={autre ?? ""} onChange={(e) => onAutre(e.target.value)} placeholder="RAL 3020" />
        </Field>
      ) : null}
    </div>
  );
}

function EtapePanneaux({ gamme, c, maj }: PropsEtape & { gamme: Gamme }) {
  return (
    <>
      <ChoixPanneau gamme={gamme} titre="Panneau extérieur" valeur={c.panneauExt} onChange={(code) => maj({ panneauExt: code })} />
      <ChoixPanneau gamme={gamme} titre="Panneau intérieur" valeur={c.panneauInt} onChange={(code) => maj({ panneauInt: code })} />
      <div className="flex flex-col gap-3 border-t border-line pt-6">
        <p className="text-sm font-semibold text-text">Teinte du bâti</p>
        <ChoixRal id="cfg-ral" valeur={c.ralBati} autre={c.autreRal} onChange={(code) => maj({ ralBati: code })} onAutre={(v) => maj({ autreRal: v })} />
        {LISTE_RAL_A_CONFIRMER ? <p className="text-xs text-text-3">Liste de teintes provisoire, à confirmer avec les 20 RAL standard de la gamme.</p> : null}
        <Case label="Bâti bicolore" detail="Une teinte différente côté intérieur" checked={c.bicolore} onChange={(v) => maj({ bicolore: v })} />
        {c.bicolore ? <ChoixRal id="cfg-ral-int" valeur={c.ralBatiInt} onChange={(code) => maj({ ralBatiInt: code })} /> : null}
      </div>
    </>
  );
}

const OPTIONS_UI: { id: IdOption; label: string; detail: string }[] = [
  { id: "coupe_feu", label: "Porte coupe-feu", detail: "Coupe-feu côté paumelles" },
  { id: "etb", label: "Entrebâilleur", detail: "Adapte la garniture intérieure" },
  { id: "microviseur_optique", label: "Microviseur optique", detail: "" },
  { id: "microviseur_numerique", label: "Microviseur numérique", detail: "Écran côté intérieur" },
  { id: "pommeau", label: "Pommeau", detail: "Côté extérieur" },
  { id: "gache", label: "Gâche électrique", detail: "Côté serrure, selon le sens d'ouverture" },
  { id: "pene_hb", label: "Pênes haut et bas", detail: "" },
  { id: "imposte", label: "Imposte", detail: "Remplissage identique au panneau" },
  { id: "prioritaire", label: "Fabrication prioritaire", detail: "" },
];

function EtapeOptions({ gamme, c, maj }: PropsEtape & { gamme: Gamme }) {
  const basculer = (id: IdOption, v: boolean) => {
    let options = v ? [...c.options, id] : c.options.filter((o) => o !== id);
    if (v && id === "microviseur_optique") options = options.filter((o) => o !== "microviseur_numerique");
    if (v && id === "microviseur_numerique") options = options.filter((o) => o !== "microviseur_optique");
    maj({ options });
  };
  return (
    <>
      <div className="grid gap-2 sm:grid-cols-2">
        {OPTIONS_UI.map((o) => {
          const d = optionDisponible(gamme, c, o.id);
          const label = optionGamme(gamme, o.id === "gache" ? (c.main === "droite" ? "gache_droite" : "gache_gauche") : o.id)?.label ?? o.label;
          return <Case key={o.id} label={label} detail={d.ok ? o.detail || undefined : d.raison} checked={aOption(c, o.id)} disabled={!d.ok && !aOption(c, o.id)} onChange={(v) => basculer(o.id, v)} />;
        })}
      </div>
      {aOption(c, "imposte") ? <Nombre id="cfg-imposte" label="Hauteur de l'imposte" value={c.hauteurImposte} min={150} onChange={(n) => maj({ hauteurImposte: n })} /> : null}
      <p className="flex items-start gap-2 text-sm text-text-3">
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        Transport et frais de port seront ajoutés avec la grille tarifaire.
      </p>
    </>
  );
}
