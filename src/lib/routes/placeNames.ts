/**
 * Cleans place names from the City of Cape Town's taxi route layer. They are typed by hand, in
 * capitals, with typos ("CROOS ROADS"), several spellings of one place, and "via" notes mixed in.
 */

export interface ParsedPlace {
  name: string;
  via: string | null;
}

/** Spelling fixes, applied anywhere in a name. Only clear typos and variants belong here. */
const SPELLING_FIXES: [pattern: RegExp, replacement: string][] = [
  [/\bCRO(SS|OS) ?R(OA|AO)DS\b/g, "CROSSROADS"],
  [/\bAPRK\b/g, "PARK"],
  [/\b(KOBERG|KOEBEGR|KEOBERG)\b/g, "KOEBERG"],
  [/\bKHAYELITSH\b/g, "KHAYELITSHA"],
  [/\bGUGULETU\b/g, "GUGULETHU"],
  [/\bDE NOON\b/g, "DU NOON"],
  [/\bEERSTERIV(I?)ER\b/g, "EERSTE RIVER"],
  [/\bGROOTTE\b/g, "GROOTE"],
  [/\bMITCHELL'S PLAIN\b/g, "MITCHELLS PLAIN"],
  [/\bSIR LOWRY'S\b/g, "SIR LOWRYS"],
  [/\bSURBURBAN\b/g, "SUBURBAN"],
  [/\bTABLEVIEW\b/g, "TABLE VIEW"],
  [/\bSUMMERGREENS\b/g, "SUMMER GREENS"],
  [/\bKUILSRIVER\b/g, "KUILS RIVER"],
  [/\bMELKBOS STRAND\b/g, "MELKBOSSTRAND"],
  [/\bBLOUBERG STRAND\b/g, "BLOUBERGSTRAND"],
  [/\bPHILLIPPI\b/g, "PHILIPPI"],
  [/\bKILLARNAY\b/g, "KILLARNEY"],
  [/\bWYNBERH\b/g, "WYNBERG"],
  [/\bCASSA ?BLANCA\b/g, "CASABLANCA"],
  [/\bSOMERSET WES\b/g, "SOMERSET WEST"],
  [/\bPRKWY\b/g, "PARKWAY"],
  [/\bAE ?& ?CI\b/g, "AE&CI"],
  [/\bV ?& ?A\b/g, "V&A"],
  [/\bREATREAT\b/g, "RETREAT"],
  [/\bHOUTBAY\b/g, "HOUT BAY"],
  [/\bSAND?DRIFT?\b/g, "SANDDRIFT"],
  [/\bMELLKBOS\b/g, "MELKBOS"],
  [/\bRIVIER STASIE\b/g, "RIVER STATION"],
  [/\bRAILWAY STATIONS?\b/g, "STATION"],
  [/ AND RETURN$/g, ""],
];

/** Different ways of writing the same place, after spelling and punctuation are fixed. */
const SAME_PLACE: Record<string, string> = {
  "TOWN CENTRE (MITCHELLS PLAIN)": "MITCHELLS PLAIN (TOWN CENTRE)",
  "TOWN CENTRE MITCHELLS PLAIN": "MITCHELLS PLAIN (TOWN CENTRE)",
  "MITCHELLS PLAIN - TOWN CENTRE": "MITCHELLS PLAIN (TOWN CENTRE)",
  "TOWN CENTRE CALYPSO SQUARE MITCHELLS PLAIN": "MITCHELLS PLAIN (CALYPSO SQUARE)",
  "3RD /7TH AVE MITCHELLS PLAIN": "MITCHELLS PLAIN (3RD/7TH AVENUE)",
  "MITCHELLS PLAIN 3RD/7TH AVENUE": "MITCHELLS PLAIN (3RD/7TH AVENUE)",
  "7TH AVENUE MITCHELLS PLAIN": "MITCHELLS PLAIN (7TH AVENUE)",
  "KHAYELITSHA SITE C": "KHAYELITSHA (SITE C)",
  "CAPE TOWN STATION DECK": "CAPE TOWN (STATION DECK)",
  "EINDHOVEN DELFT": "EINDHOVEN (DELFT)",
  "LEIDEN DELFT": "LEIDEN (DELFT)",
  "THE HAGUE DELFT": "THE HAGUE (DELFT)",
  "VOORBRUG DELFT": "VOORBRUG (DELFT)",
  "SANLAM CENTRE PAROW": "SANLAM CENTRE (PAROW)",
  "PAROW SANLAM CENTRE": "SANLAM CENTRE (PAROW)",
  "RATANGA JUNCTION CENTURY CITY": "RATANGA JUNCTION",
  "CENTURY CITY (RATANGA)": "RATANGA JUNCTION",
  "MAKHAZA KHAYELITSHA": "KHAYELITSHA (MAKHAZA)",
  "WESFLEUR ATLANTIS": "ATLANTIS (WESFLEUR)",
  "FABRIEKS AREA ATLANTIS": "FABRIEKS AREA (ATLANTIS)",
  "7TH & 11TH AVE,RETREAT": "RETREAT (7TH & 11TH AVENUE)",
  "NYANGA TERM": "NYANGA TERMINUS",
};

const KEEP_UPPERCASE = /^(AE&CI|V&A|AZ|[A-Z]\d+)$/;

/** Upper-cases, tidies spaces and fixes known misspellings. Also used on what users search for. */
export function fixSpelling(raw: string): string {
  const tidy = raw.toUpperCase().replace(/\s+/g, " ").trim();
  return SPELLING_FIXES.reduce((name, [pattern, fix]) => name.replace(pattern, fix), tidy);
}

/** Splits "CLAREMONT (VIA PHILIPPI)" into the place and the via note. */
function splitVia(text: string): { place: string; via: string } {
  const patterns = [
    /^VIA (?<via>.+?) ?- ?(?<place>.+)$/,
    /^VIA (?<via>\S+) (?<place>\S+)$/,
    /^(?<place>.+?) ?\( ?VIA ?(?<via>[^)]*)\)?$/,
    /^(?<place>.+?) VIA (?<via>.+)$/,
    // A list of roads in brackets is a via note too: "CAPE TOWN (HIGHLANDS DR, VANGUARD, N2)".
    /^(?<place>.+?) ?\((?<via>[^)]*,[^)]*)\)$/,
  ];
  for (const pattern of patterns) {
    const groups = pattern.exec(text)?.groups;
    if (groups) {
      return { place: groups.place ?? "", via: (groups.via ?? "").replace(/ VIA /g, ", ").trim() };
    }
  }
  return { place: text, via: "" };
}

/** "LEIDEN,DELFT" and "LEIDEN(DELFT)" both become "LEIDEN (DELFT)". Lists with "&" are kept. */
function normaliseArea(place: string): string {
  const spaced = place.replace(/ ?\( ?/g, " (");
  const commaArea = /^([^,(&]+?) ?, ?([^,(&]+)$/.exec(spaced);
  return commaArea ? `${commaArea[1]} (${commaArea[2]})` : spaced;
}

function toTitleCase(text: string): string {
  return text
    .split(" ")
    .map((word) => {
      const bare = word.replace(/[(),]/g, "");
      if (KEEP_UPPERCASE.test(bare)) return word;
      return word
        .toLowerCase()
        .replace(/(^|[(\-/])([a-z])/g, (_, lead, letter) => lead + letter.toUpperCase());
    })
    .join(" ");
}

/** Returns null when the source has no usable name. */
export function parsePlace(raw: string): ParsedPlace | null {
  const { place, via } = splitVia(fixSpelling(raw));
  const name = normaliseArea(place);
  if (!name) return null;
  return { name: toTitleCase(SAME_PLACE[name] ?? name), via: via ? toTitleCase(via) : null };
}
