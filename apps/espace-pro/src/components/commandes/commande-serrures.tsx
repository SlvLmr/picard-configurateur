"use client";

import {
  BadgePercent,
  ChevronDown,
  DoorClosed,
  FileDown,
  Hand,
  KeySquare,
  Link2,
  Lock,
  LockKeyhole,
  Minus,
  MoveVertical,
  Package,
  PanelRight,
  Plus,
  Search,
  ShoppingCart,
  Timer,
  Trash2,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { KpiBand } from "@/components/ui/kpi";
import { PageHeader } from "@/components/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Picto } from "@/components/ui/picto";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import {
  CATALOGUE,
  COMMANDES,
  FACTURES,
  FAMILLES,
  STATUTS_COMMANDE,
  prixClient,
  produitParRef,
  totalCommande,
  type Famille,
  type Produit,
} from "@/lib/demo/commandes";
import { formatEuros } from "@/lib/format";

const ICONES: Record<Famille, LucideIcon> = {
  cylindre: KeySquare,
  multipoint: LockKeyhole,
  applique: Lock,
  cremone: MoveVertical,
  gache: PanelRight,
  ferme_porte: DoorClosed,
  entrebailleur: Link2,
  poignee: Hand,
};

type Onglet = "catalogue" | "commandes" | "factures";
const dateCourte = (iso: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

/** Commande serrures : catalogue aux conditions du client, panier, suivi des commandes et factures. */
export function CommandeSerrures() {
  const [onglet, setOnglet] = useState<Onglet>("catalogue");
  const [panier, setPanier] = useState<Record<string, number>>({});
  const enCours = COMMANDES.filter((c) => c.statut !== "livree").length;
  const duMois = COMMANDES.filter((c) => c.date.startsWith("2026-11")).reduce((s, c) => s + totalCommande(c), 0);
  const nbPanier = Object.values(panier).reduce((s, n) => s + n, 0);

  const ajouter = (ref: string, n: number) =>
    setPanier((p) => {
      const q = Math.max(0, (p[ref] ?? 0) + n);
      const suite = { ...p };
      if (q === 0) delete suite[ref];
      else suite[ref] = q;
      return suite;
    });

  return (
    <>
      <PageHeader
        title="Commande serrures"
        description="Serrures, cylindres et accessoires aux conditions de votre compte, livrés sous 48 heures pour les références en stock."
        actions={
          <Button variant="secondary" onClick={() => setOnglet("catalogue")}>
            <ShoppingCart aria-hidden />
            Panier
            <span className="tabular rounded-full bg-sunken px-2 text-xs font-semibold text-text-2">{nbPanier}</span>
          </Button>
        }
      />
      <KpiBand
        className="mb-8"
        items={[
          { label: "Commandes en cours", value: enCours, icon: Package, tone: "cta", note: "En préparation ou expédiées" },
          { label: "Commandé en novembre", value: formatEuros(duMois), icon: ShoppingCart, tone: "accent", delta: { text: "+12 %", sens: "up", bon: true }, note: "Montant HT" },
          { label: "Délai moyen de livraison", value: "2,4", unit: "jours", icon: Timer, tone: "success", note: "Sur les 3 derniers mois" },
          { label: "Remise de votre compte", value: "32", unit: "%", icon: BadgePercent, tone: "neutral", note: "Moyenne sur le catalogue" },
        ]}
      />
      <div className="mb-6">
        <Segmented
          label="Affichage"
          value={onglet}
          onChange={setOnglet}
          options={[
            { value: "catalogue", label: "Catalogue", count: CATALOGUE.length },
            { value: "commandes", label: "Mes commandes", count: COMMANDES.length },
            { value: "factures", label: "Factures", count: FACTURES.length },
          ]}
        />
      </div>
      {onglet === "catalogue" ? <Catalogue panier={panier} ajouter={ajouter} vider={() => setPanier({})} /> : null}
      {onglet === "commandes" ? <MesCommandes /> : null}
      {onglet === "factures" ? <Factures /> : null}
    </>
  );
}

/* ───────── Catalogue et panier ───────── */
function Catalogue({ panier, ajouter, vider }: { panier: Record<string, number>; ajouter: (ref: string, n: number) => void; vider: () => void }) {
  const toast = useToast();
  const [famille, setFamille] = useState<Famille | "toutes">("toutes");
  const [recherche, setRecherche] = useState("");
  const produits = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return CATALOGUE.filter((p) => (famille === "toutes" || p.famille === famille) && (!q || `${p.nom} ${p.ref} ${p.detail}`.toLowerCase().includes(q)));
  }, [famille, recherche]);
  const lignes = Object.entries(panier).map(([ref, qte]) => ({ p: produitParRef(ref), qte }));
  const ht = lignes.reduce((s, l) => s + prixClient(l.p) * l.qte, 0);
  const valider = () => {
    toast("Commande transmise (démonstration)");
    vider();
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <div className="relative max-w-md">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3" />
            <Input aria-label="Rechercher une référence" placeholder="Rechercher un produit ou une référence" value={recherche} onChange={(e) => setRecherche(e.target.value)} className="pl-10" />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["toutes", ...(Object.keys(FAMILLES) as Famille[])] as const).map((f) => {
              const on = famille === f;
              const n = f === "toutes" ? CATALOGUE.length : CATALOGUE.filter((p) => p.famille === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFamille(f)}
                  className={cn(
                    "inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors",
                    on ? "border-text bg-text text-surface" : "border-line-strong bg-surface text-text-2 hover:text-text",
                  )}
                >
                  {f === "toutes" ? "Tout le catalogue" : FAMILLES[f]}
                  <span className={cn("tabular text-xs", on ? "opacity-80" : "text-text-3")}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        {produits.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {produits.map((p) => (
              <CarteProduit key={p.ref} p={p} qte={panier[p.ref] ?? 0} ajouter={ajouter} />
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-line-strong px-6 py-12 text-center text-sm text-text-2">Aucun produit ne correspond à votre recherche.</p>
        )}
      </div>

      <Panel className="xl:sticky xl:top-24">
        <PanelHeader title="Votre panier" description={lignes.length ? `${lignes.length} référence${lignes.length > 1 ? "s" : ""}` : "Ajoutez des produits du catalogue"} />
        {lignes.length ? (
          <>
            <ul className="border-t border-line">
              {lignes.map(({ p, qte }) => (
                <li key={p.ref} className="flex items-start gap-3 border-b border-line px-6 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text">{p.nom}</p>
                    <p className="text-xs text-text-3">
                      {p.ref}, {qte} x {formatEuros(prixClient(p))}
                    </p>
                  </div>
                  <span className="tabular text-sm font-semibold text-text">{formatEuros(prixClient(p) * qte)}</span>
                  <button type="button" aria-label={`Retirer ${p.nom}`} onClick={() => ajouter(p.ref, -qte)} className="rounded-md p-1 text-text-3 hover:bg-sunken hover:text-danger">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <PanelBody className="pt-4">
              <dl className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between text-text-2">
                  <dt>Total HT</dt>
                  <dd className="tabular">{formatEuros(ht)}</dd>
                </div>
                <div className="flex justify-between text-text-2">
                  <dt>TVA 20 %</dt>
                  <dd className="tabular">{formatEuros(ht * 0.2)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-text">
                  <dt>Total TTC</dt>
                  <dd className="tabular">{formatEuros(ht * 1.2)}</dd>
                </div>
              </dl>
              <p className="mt-3 flex items-center gap-2 text-xs text-text-3">
                <Truck aria-hidden className="size-4" />
                Franco de port à partir de 300 € HT
              </p>
              <Button variant="primary" className="mt-4 w-full" onClick={valider}>
                Valider la commande
              </Button>
            </PanelBody>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 border-t border-line px-6 py-10 text-center">
            <Picto icon={ShoppingCart} tone="neutral" />
            <p className="text-sm text-text-2">Votre panier est vide.</p>
          </div>
        )}
      </Panel>
    </div>
  );
}

function CarteProduit({ p, qte, ajouter }: { p: Produit; qte: number; ajouter: (ref: string, n: number) => void }) {
  const Icone = ICONES[p.famille];
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-card">
      <div className="relative grid h-24 place-items-center bg-[radial-gradient(circle_at_30%_20%,var(--surface),var(--sunken))]">
        <span className="grid size-12 place-items-center rounded-full bg-surface text-accent-strong shadow-card">
          <Icone className="size-6" strokeWidth={1.5} aria-hidden />
        </span>
        {p.a2p ? (
          <span className="absolute left-3 top-3 rounded-sm bg-nav px-2 py-0.5 text-xs font-semibold text-white">
            A2P {"★".repeat(p.a2p)}
          </span>
        ) : null}
        <span className="tabular absolute right-3 top-3 rounded-sm bg-cta px-2 py-0.5 text-xs font-semibold text-cta-text">-{p.remise} %</span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-medium text-text-3">
          {FAMILLES[p.famille]}, réf. {p.ref}
        </p>
        <p className="font-semibold leading-snug text-text">{p.nom}</p>
        <p className="text-sm text-text-2">{p.detail}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <p className="tabular text-lg font-bold text-text">{formatEuros(prixClient(p))}</p>
            <p className="tabular text-xs text-text-3">
              <span className="line-through">{formatEuros(p.prixPublic)}</span> HT
            </p>
          </div>
          <span className={cn("inline-flex items-center gap-1 text-xs font-medium", p.dispo === "stock" ? "text-success" : "text-warning")}>
            <span aria-hidden className={cn("size-2 rounded-full", p.dispo === "stock" ? "bg-success" : "bg-warning")} />
            {p.dispo === "stock" ? "En stock" : "Sous 5 jours"}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          {qte ? (
            <div className="flex items-center rounded-md border border-line-strong">
              <button type="button" aria-label="Retirer un" onClick={() => ajouter(p.ref, -1)} className="grid size-10 place-items-center text-text-2 hover:text-text">
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="tabular w-8 text-center text-sm font-semibold">{qte}</span>
              <button type="button" aria-label="Ajouter un" onClick={() => ajouter(p.ref, 1)} className="grid size-10 place-items-center text-text-2 hover:text-text">
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}
          <Button variant={qte ? "secondary" : "primary"} className="flex-1" onClick={() => ajouter(p.ref, 1)}>
            <ShoppingCart aria-hidden />
            {qte ? "Ajouter encore" : "Ajouter au panier"}
          </Button>
        </div>
      </div>
    </li>
  );
}

/* ───────── Mes commandes ───────── */
function MesCommandes() {
  const [ouverte, setOuverte] = useState<string | null>(COMMANDES[0].numero);
  return (
    <Panel>
      <PanelHeader title="Mes commandes" description="Les 3 derniers mois" />
      <ul>
        {COMMANDES.map((c) => {
          const s = STATUTS_COMMANDE[c.statut];
          const on = ouverte === c.numero;
          return (
            <li key={c.numero} className="border-t border-line">
              <button type="button" aria-expanded={on} onClick={() => setOuverte(on ? null : c.numero)} className="flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-sunken">
                <Picto icon={c.statut === "livree" ? Package : c.statut === "expediee" ? Truck : Timer} tone={s.variant === "warning" ? "warning" : s.variant === "accent" ? "accent" : "success"} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-text">
                    {c.numero} <span className="font-normal text-text-3">du {dateCourte(c.date)}</span>
                  </p>
                  <p className="truncate text-sm text-text-2">{c.reference}</p>
                </div>
                <Badge variant={s.variant}>{s.label}</Badge>
                <span className="tabular hidden w-24 text-right text-sm font-semibold text-text sm:block">{formatEuros(totalCommande(c))}</span>
                <ChevronDown aria-hidden className={cn("size-4 text-text-3 transition-transform", on && "rotate-180")} />
              </button>
              {on ? (
                <div className="grid gap-6 bg-sunken/40 px-6 pb-6 pt-2 md:grid-cols-[minmax(0,1fr)_260px]">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-text-3">
                        <th className="py-2 font-medium">Produit</th>
                        <th className="py-2 text-right font-medium">Quantité</th>
                        <th className="py-2 text-right font-medium">Montant HT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.lignes.map((l) => {
                        const p = produitParRef(l.ref);
                        return (
                          <tr key={l.ref} className="border-t border-line">
                            <td className="py-2">
                              <span className="font-medium text-text">{p.nom}</span>
                              <span className="ml-2 text-text-3">{p.ref}</span>
                            </td>
                            <td className="tabular py-2 text-right">{l.qte}</td>
                            <td className="tabular py-2 text-right font-semibold">{formatEuros(prixClient(p) * l.qte)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="flex flex-col gap-2 text-sm">
                    {c.suivi ? (
                      <p className="text-text-2">
                        Suivi transporteur <span className="tabular font-semibold text-text">{c.suivi}</span>
                      </p>
                    ) : null}
                    {c.livraisonPrevue && c.statut !== "livree" ? (
                      <p className="text-text-2">
                        Livraison prévue le <span className="font-semibold text-text">{dateCourte(c.livraisonPrevue)}</span>
                      </p>
                    ) : null}
                    {c.statut === "livree" ? <p className="text-text-2">Livrée et réceptionnée.</p> : null}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ───────── Factures ───────── */
function Factures() {
  const toast = useToast();
  return (
    <Panel>
      <PanelHeader title="Factures" description="Téléchargeables au format PDF" />
      <ul>
        {FACTURES.map((f) => {
          const c = COMMANDES.find((x) => x.numero === f.commande)!;
          return (
            <li key={f.numero} className="flex items-center gap-4 border-t border-line px-6 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-text">{f.numero}</p>
                <p className="text-sm text-text-2">
                  Commande {f.commande} du {dateCourte(f.date)}, échéance le {dateCourte(f.echeance)}
                </p>
              </div>
              <Badge variant={f.payee ? "success" : "warning"}>{f.payee ? "Réglée" : "À régler"}</Badge>
              <span className="tabular hidden w-40 text-right text-sm font-semibold text-text sm:block">{formatEuros(totalCommande(c) * 1.2)} TTC</span>
              <Button variant="ghost" size="sm" onClick={() => toast(`Facture ${f.numero} téléchargée (démonstration)`)}>
                <FileDown aria-hidden />
                PDF
              </Button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
