import { canonicalTeam } from "./compute";
import type { GroupDef, Match } from "./matches";

/** Fixed verified starter edition; source includes dates, extra time and shootouts. */
export const africa2004Source = "https://rsssf.org/tables/04a.html";
export const africa2004Groups: GroupDef[] = [
  {
    "name": "A",
    "teams": [
      "Túnez",
      "Guinea",
      "Ruanda",
      "RD Congo"
    ]
  },
  {
    "name": "B",
    "teams": [
      "Malí",
      "Senegal",
      "Kenia",
      "Burkina Faso"
    ]
  },
  {
    "name": "C",
    "teams": [
      "Camerún",
      "Argelia",
      "Egipto",
      "Zimbabue"
    ]
  },
  {
    "name": "D",
    "teams": [
      "Marruecos",
      "Nigeria",
      "Sudáfrica",
      "Benín"
    ]
  }
];
export const africa2004Matches: Match[] = [
  {
    "stage": "group",
    "group_name": "A",
    "home": "Túnez",
    "away": "Ruanda",
    "home_goals": 2,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-24"
  },
  {
    "stage": "group",
    "group_name": "A",
    "home": "RD Congo",
    "away": "Guinea",
    "home_goals": 1,
    "away_goals": 2,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-25"
  },
  {
    "stage": "group",
    "group_name": "A",
    "home": "Túnez",
    "away": "RD Congo",
    "home_goals": 3,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-28"
  },
  {
    "stage": "group",
    "group_name": "A",
    "home": "Ruanda",
    "away": "Guinea",
    "home_goals": 1,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-28"
  },
  {
    "stage": "group",
    "group_name": "A",
    "home": "Túnez",
    "away": "Guinea",
    "home_goals": 1,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-01"
  },
  {
    "stage": "group",
    "group_name": "A",
    "home": "Ruanda",
    "away": "RD Congo",
    "home_goals": 1,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-01"
  },
  {
    "stage": "group",
    "group_name": "B",
    "home": "Senegal",
    "away": "Burkina Faso",
    "home_goals": 0,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-26"
  },
  {
    "stage": "group",
    "group_name": "B",
    "home": "Kenia",
    "away": "Malí",
    "home_goals": 1,
    "away_goals": 3,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-26"
  },
  {
    "stage": "group",
    "group_name": "B",
    "home": "Burkina Faso",
    "away": "Malí",
    "home_goals": 1,
    "away_goals": 3,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-30"
  },
  {
    "stage": "group",
    "group_name": "B",
    "home": "Senegal",
    "away": "Kenia",
    "home_goals": 3,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-30"
  },
  {
    "stage": "group",
    "group_name": "B",
    "home": "Senegal",
    "away": "Malí",
    "home_goals": 1,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-02"
  },
  {
    "stage": "group",
    "group_name": "B",
    "home": "Burkina Faso",
    "away": "Kenia",
    "home_goals": 0,
    "away_goals": 3,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-02"
  },
  {
    "stage": "group",
    "group_name": "C",
    "home": "Zimbabue",
    "away": "Egipto",
    "home_goals": 1,
    "away_goals": 2,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-25"
  },
  {
    "stage": "group",
    "group_name": "C",
    "home": "Camerún",
    "away": "Argelia",
    "home_goals": 1,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-25"
  },
  {
    "stage": "group",
    "group_name": "C",
    "home": "Camerún",
    "away": "Zimbabue",
    "home_goals": 5,
    "away_goals": 3,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-29"
  },
  {
    "stage": "group",
    "group_name": "C",
    "home": "Argelia",
    "away": "Egipto",
    "home_goals": 2,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-29"
  },
  {
    "stage": "group",
    "group_name": "C",
    "home": "Camerún",
    "away": "Egipto",
    "home_goals": 0,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-03"
  },
  {
    "stage": "group",
    "group_name": "C",
    "home": "Argelia",
    "away": "Zimbabue",
    "home_goals": 1,
    "away_goals": 2,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-03"
  },
  {
    "stage": "group",
    "group_name": "D",
    "home": "Nigeria",
    "away": "Marruecos",
    "home_goals": 0,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-27"
  },
  {
    "stage": "group",
    "group_name": "D",
    "home": "Sudáfrica",
    "away": "Benín",
    "home_goals": 2,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-27"
  },
  {
    "stage": "group",
    "group_name": "D",
    "home": "Nigeria",
    "away": "Sudáfrica",
    "home_goals": 4,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-31"
  },
  {
    "stage": "group",
    "group_name": "D",
    "home": "Marruecos",
    "away": "Benín",
    "home_goals": 4,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-01-31"
  },
  {
    "stage": "group",
    "group_name": "D",
    "home": "Marruecos",
    "away": "Sudáfrica",
    "home_goals": 1,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-04"
  },
  {
    "stage": "group",
    "group_name": "D",
    "home": "Nigeria",
    "away": "Benín",
    "home_goals": 2,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-04"
  },
  {
    "stage": "qf",
    "group_name": null,
    "home": "Túnez",
    "away": "Senegal",
    "home_goals": 1,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-07"
  },
  {
    "stage": "qf",
    "group_name": null,
    "home": "Malí",
    "away": "Guinea",
    "home_goals": 2,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-07"
  },
  {
    "stage": "qf",
    "group_name": null,
    "home": "Camerún",
    "away": "Nigeria",
    "home_goals": 1,
    "away_goals": 2,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-08"
  },
  {
    "stage": "qf",
    "group_name": null,
    "home": "Marruecos",
    "away": "Argelia",
    "home_goals": 3,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": true,
    "played_on": "2004-02-08"
  },
  {
    "stage": "sf",
    "group_name": null,
    "home": "Túnez",
    "away": "Nigeria",
    "home_goals": 1,
    "away_goals": 1,
    "home_pens": 5,
    "away_pens": 3,
    "extra_time": true,
    "played_on": "2004-02-11"
  },
  {
    "stage": "sf",
    "group_name": null,
    "home": "Marruecos",
    "away": "Malí",
    "home_goals": 4,
    "away_goals": 0,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-11"
  },
  {
    "stage": "third",
    "group_name": null,
    "home": "Nigeria",
    "away": "Malí",
    "home_goals": 2,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-13"
  },
  {
    "stage": "final",
    "group_name": null,
    "home": "Túnez",
    "away": "Marruecos",
    "home_goals": 2,
    "away_goals": 1,
    "home_pens": null,
    "away_pens": null,
    "extra_time": false,
    "played_on": "2004-02-14"
  }
];

/** Keep an existing fixture even when its score, orientation or date differs. */
export function missingHistoricalMatches(existing: readonly Match[], historical: readonly Match[] = africa2004Matches): Match[] {
  const pair = (m: Match) => [canonicalTeam(m.home), canonicalTeam(m.away)].sort().join("|");
  return historical.filter((candidate) => !existing.some((saved) => saved.stage === candidate.stage &&
    (["final", "third"].includes(candidate.stage) || pair(saved) === pair(candidate))));
}
