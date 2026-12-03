import { useCallback, useState } from "react";
import { nearestStations, type GeoPoint, type NearbyResult, type Station } from "@FasoGuide/shared";

type State =
  | { s: "idle" }
  | { s: "asking" }
  | { s: "done"; results: NearbyResult[]; pos: GeoPoint }
  | { s: "error"; reason: "DENIED" | "UNAVAILABLE" | "TIMEOUT" | "UNSUPPORTED" | "NETWORK" | "NONE" };

/** À appeler UNIQUEMENT depuis un clic (le navigateur demande alors l'autorisation). La position reste dans le navigateur. */
export function useNearest(apiUrl: string) {
  const [state, set] = useState<State>({ s: "idle" });
  const locate = useCallback((offer: "LEGALISATION_ORDINAIRE" | "LEGALISATION_SPECIALE" | "CNIB_ENROLEMENT") => {
    if (!("geolocation" in navigator)) return set({ s: "error", reason: "UNSUPPORTED" });
    set({ s: "asking" });
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          const res = await fetch(`${apiUrl}/api/public/commissariats`);
          if (!res.ok) throw new Error();
          const { stations } = (await res.json()) as { stations: Station[] };
          const pos = { lat: p.coords.latitude, lng: p.coords.longitude };
          const results = nearestStations(pos, stations, offer);
          set(results.length ? { s: "done", results, pos } : { s: "error", reason: "NONE" });
        } catch { set({ s: "error", reason: "NETWORK" }); }
      },
      (e) => set({ s: "error", reason: e.code === 1 ? "DENIED" : e.code === 3 ? "TIMEOUT" : "UNAVAILABLE" }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  }, [apiUrl]);
  return { state, locate };
}
