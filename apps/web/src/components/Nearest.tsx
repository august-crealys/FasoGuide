import { nearestStations, type NearbyResult, type OfferingCode, type Station } from "@FasoGuide/shared";
import { useCallback, useState } from "react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { StatusBadge } from "./ui";

type S = { s: "idle" } | { s: "asking" } | { s: "done"; r: NearbyResult[] } | { s: "err"; why: string };
const WHY: Record<string, string> = { DENIED: "Vous avez refusé la localisation. Choisissez plutôt votre arrondissement dans l'annuaire.", UNAVAILABLE: "Position indisponible.", TIMEOUT: "La position met trop de temps à répondre.", UNSUPPORTED: "Ce téléphone ne permet pas la localisation.", NETWORK: "Connexion impossible. Réessayez.", NONE: "Aucun commissariat vérifié ou à confirmer n'est enregistré près de vous pour le moment. Consultez l'annuaire." };

/** Le tri par distance se fait ici, dans le navigateur : la position n'est jamais envoyée au serveur. */
export default function Nearest({ offer }: { offer: OfferingCode }) {
  const { t } = useI18n();
  const [st, set] = useState<S>({ s: "idle" });
  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) return set({ s: "err", why: "UNSUPPORTED" });
    set({ s: "asking" });
    navigator.geolocation.getCurrentPosition(async (p) => {
      try {
        const { stations } = await api<{ stations: Station[] }>("/public/commissariats");
        const r = nearestStations({ lat: p.coords.latitude, lng: p.coords.longitude }, stations, offer);
        set(r.length ? { s: "done", r } : { s: "err", why: "NONE" });
      } catch { set({ s: "err", why: "NETWORK" }); }
    }, (e) => set({ s: "err", why: e.code === 1 ? "DENIED" : e.code === 3 ? "TIMEOUT" : "UNAVAILABLE" }), { timeout: 10000, maximumAge: 60000 });
  }, [offer]);
  return (
    <section className="card" aria-live="polite">
      <button className="btn" onClick={locate} disabled={st.s === "asking"}>{st.s === "asking" ? t("asking") : t("nearest")}</button>
      <p className="mut"><small>{t("nearestHint")}</small></p>
      {st.s === "err" && <p className="err" role="alert">{WHY[st.why]}</p>}
      {st.s === "done" && <ul style={{ listStyle: "none", padding: 0 }}>{st.r.map(({ station, km, verified }) => (
        <li key={station.id} className="card" style={{ marginTop: 8 }}>
          <b>{station.name}</b> <StatusBadge ok={verified} /><br />
          <span>{km} km {t("birdDist")}</span>{station.address && <><br /><span className="mut">{station.address}</span></>}<br />
          <a href={`https://www.openstreetmap.org/?mlat=${station.lat}&mlon=${station.lng}#map=17/${station.lat}/${station.lng}`} target="_blank" rel="noopener noreferrer">{t("route")}</a>
        </li>))}</ul>}
    </section>
  );
}
