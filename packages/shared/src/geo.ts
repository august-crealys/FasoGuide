import type { OfferingCode, ValidationStatus } from "./types";

export interface GeoPoint { lat: number; lng: number }
export interface Station {
  id: string; name: string; address?: string | null;
  lat: number | null; lng: number | null;
  /** Statut de l'administration elle-même. */
  status: ValidationStatus;
  /** Services proposés, avec leur propre statut de validation. */
  offers: { code: OfferingCode; status: ValidationStatus }[];
}
export interface NearbyResult { station: Station; km: number; verified: boolean }

/** Rectangle englobant approximatif du Burkina Faso : écarte les coordonnées aberrantes. */
export function isValidCoord(lat: number | null | undefined, lng: number | null | undefined): lat is number {
  return typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng)
    && lat >= 9.3 && lat <= 15.2 && lng >= -5.6 && lng <= 2.5;
}

/** Distance à vol d'oiseau (km). Ce n'est PAS la distance par la route. */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const SHOWN: ValidationStatus[] = ["VALIDATED", "IMPORTED", "TO_VERIFY", "PENDING", "TO_UPDATE"];

/**
 * Stations les plus proches proposant `offer`. Calcul 100 % local : la position n'est jamais envoyée au serveur.
 * `verified` = administration ET service validés. Le reste doit être affiché « À confirmer ».
 */
export function nearestStations(pos: GeoPoint, stations: Station[], offer: OfferingCode, opts: { limit?: number; maxKm?: number } = {}): NearbyResult[] {
  const { limit = 3, maxKm = 60 } = opts;
  const out: NearbyResult[] = [];
  for (const s of stations) {
    if (!isValidCoord(s.lat, s.lng) || !SHOWN.includes(s.status)) continue;
    const o = s.offers.find((x) => x.code === offer);
    if (!o || !SHOWN.includes(o.status)) continue;
    const km = haversineKm(pos, { lat: s.lat as number, lng: s.lng as number });
    if (km <= maxKm) out.push({ station: s, km: Math.round(km * 10) / 10, verified: s.status === "VALIDATED" && o.status === "VALIDATED" });
  }
  return out.sort((a, b) => a.km - b.km).slice(0, limit);
}
