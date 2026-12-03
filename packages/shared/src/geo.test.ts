import { describe, expect, it } from "vitest";
import { haversineKm, isValidCoord, nearestStations, type Station } from "./index";

const mk = (id: string, lat: number | null, lng: number | null, st: any = "VALIDATED", os: any = "VALIDATED", code: any = "LEGALISATION_ORDINAIRE"): Station =>
  ({ id, name: id, lat, lng, status: st, offers: [{ code, status: os }] });
const here = { lat: 12.3714, lng: -1.5197 };

describe("geo", () => {
  it("distance nulle et ordre de grandeur", () => {
    expect(haversineKm(here, here)).toBe(0);
    expect(haversineKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.2, 0);
  });
  it("rejette les coordonnées aberrantes ou absentes", () => {
    expect(isValidCoord(12.37, -1.52)).toBe(true);
    expect(isValidCoord(0, 0)).toBe(false);
    expect(isValidCoord(null, null)).toBe(false);
  });
  it("trie par distance et marque le statut vérifié", () => {
    const r = nearestStations(here, [mk("loin", 12.45, -1.52), mk("pres", 12.38, -1.52, "IMPORTED"), mk("moyen", 12.40, -1.52)], "LEGALISATION_ORDINAIRE");
    expect(r.map((x) => x.station.id)).toEqual(["pres", "moyen", "loin"]);
    expect(r[0].verified).toBe(false);
    expect(r[1].verified).toBe(true);
  });
  it("ignore sans coordonnées, sans le service, brouillon/archivé, ou hors rayon", () => {
    const r = nearestStations(here, [mk("a", null, null), mk("b", 12.38, -1.52, "VALIDATED", "VALIDATED", "CNIB_ENROLEMENT"), mk("c", 12.38, -1.52, "DRAFT"), mk("d", 12.38, -1.52, "ARCHIVED"), mk("e", 12.38, -1.52, "VALIDATED", "DRAFT"), mk("f", 13.5, -1.52)], "LEGALISATION_ORDINAIRE");
    expect(r).toEqual([]);
  });
  it("respecte la limite", () => {
    const l = [1, 2, 3, 4].map((i) => mk("s" + i, 12.37 + i / 100, -1.52));
    expect(nearestStations(here, l, "LEGALISATION_ORDINAIRE", { limit: 2 })).toHaveLength(2);
  });
});
