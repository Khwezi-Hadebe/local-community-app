import { describe, expect, it } from "vitest";
import { parsePlace } from "@/lib/routes/placeNames";

describe("parsePlace", () => {
  it.each([
    ["BELLVILLE", "Bellville", null],
    ["CROOS ROADS(JO-BURG STORES)", "Crossroads (Jo-Burg Stores)", null],
    ["GRASSY APRK", "Grassy Park", null],
    ["GUGULETU", "Gugulethu", null],
    ["LEIDEN,DELFT", "Leiden (Delft)", null],
    ["TOWN CENTRE,MITCHELLS PLAIN", "Mitchells Plain (Town Centre)", null],
    ["V & A WATERFRONT", "V&A Waterfront", null],
    ["CLAREMONT(VIA WYNBERG)", "Claremont", "Wynberg"],
    ["CLAREMONT (VIA CROSS ROADS)", "Claremont", "Crossroads"],
    ["VASCO VIA N1 CITY", "Vasco", "N1 City"],
    ["VIA LIME RD -WYNBERH", "Wynberg", "Lime Rd"],
    ["VIA ALBATROS MACASSAR", "Macassar", "Albatros"],
    ["CAPE TOWN (HIGHLANDS DR, VANGUARD, N2)", "Cape Town", "Highlands Dr, Vanguard, N2"],
    ["SOMERSET WEST (VIA", "Somerset West", null],
    ["WEST BEACH, SUNNINGDALE & PARKLANDS", "West Beach, Sunningdale & Parklands", null],
  ])("reads %s", (raw, name, via) => {
    expect(parsePlace(raw)).toEqual({ name, via });
  });

  it("returns null for a blank name", () => {
    expect(parsePlace(" ")).toBeNull();
  });
});
