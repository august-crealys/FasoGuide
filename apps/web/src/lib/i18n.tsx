import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang, LangMap } from "@FasoGuide/shared";

// Le français est la référence. Mooré et dioula : AUCUNE traduction n'est inventée ; le français s'affiche tant qu'elle n'est pas validée.
const FR: Record<string, string> = {
  home: "Accueil", procs: "Démarches", dir: "Annuaire", assistant: "Assistant IA", sources: "Sources", help: "Aide", admin: "Espace administration",
  tagline: "Des repères pour vos démarches administratives.", ask: "Quelle démarche souhaitez-vous effectuer ?",
  heroLead: "Consultez les démarches référencées et les informations vérifiées lorsqu’une source est disponible. Les éléments manquants sont signalés.", start: "Commencer", search: "Rechercher",
  searchPh: "Ex. certificat de résidence", primary: "Choisissez votre démarche", other: "Autres services", how: "Comment ça marche",
  s1: "Choisissez une démarche référencée", s2: "Répondez à quelques questions d’orientation", s3: "Consultez les informations vérifiées et les points à confirmer",
  back: "Retour", next: "Continuer", seeAll: "Voir toutes les démarches", startOrient: "Commencer mon orientation", loading: "Chargement…",
  error: "Une erreur est survenue. Vérifiez votre connexion et réessayez.", retry: "Réessayer", empty: "Aucun résultat.",
  toConfirm: "À confirmer", verified: "Vérifié", notTranslated: "Traduction non validée : le texte reste en français.",
  testBanner: "Les informations affichées doivent être vérifiées auprès des administrations concernées.",
  whereGo: "Où aller ?", bring: "Ce qu'il faut apporter", cost: "Combien cela coûte ?", when: "Quand y aller ?", then: "Que faire ensuite ?", srcT: "Sources et date de vérification",
  confirmWith: "Informations à confirmer auprès de l'administration compétente.", simple: "Mode facile", report: "Signaler une information incorrecte",
  unknownSector: "Je ne connais pas mon secteur", chooseSector: "Choisir un secteur", summary: "Récapitulatif", seeResult: "Voir le résultat",
  step: "Étape", of: "sur", fix: "Modifier", restart: "Recommencer", login: "Connexion", logout: "Se déconnecter", notFound: "Page introuvable",
  nearest: "Trouver le commissariat le plus proche", nearestHint: "Votre position reste sur votre téléphone : elle n'est jamais envoyée à nos serveurs.",
  asking: "Recherche de votre position…", birdDist: "à vol d'oiseau", route: "Itinéraire",
};
const DICT: Record<Lang, Record<string, string>> = { fr: FR, mo: {}, di: {} };
export const LANGS: { code: Lang; label: string }[] = [{ code: "fr", label: "Français" }, { code: "mo", label: "Mooré" }, { code: "di", label: "Dioula" }];

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; L: (m?: LangMap | null) => string; simple: boolean; setSimple: (b: boolean) => void }
const C = createContext<Ctx>(null as never);
export const useI18n = () => useContext(C);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<Lang>(() => (localStorage.getItem("ff_lang") as Lang) || "fr");
  const [simple, setSimpleS] = useState(() => localStorage.getItem("ff_simple") === "1");
  useEffect(() => { document.documentElement.lang = lang === "fr" ? "fr" : lang; }, [lang]);
  useEffect(() => { document.body.classList.toggle("simple", simple); }, [simple]);
  const v = useMemo<Ctx>(() => ({
    lang, simple,
    setLang: (l) => { localStorage.setItem("ff_lang", l); setLangS(l); },
    setSimple: (b) => { localStorage.setItem("ff_simple", b ? "1" : "0"); setSimpleS(b); },
    t: (k) => DICT[lang][k] ?? FR[k] ?? k,
    L: (m) => (m ? (lang !== "fr" && m[lang]) || m.fr : ""),
  }), [lang, simple]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
