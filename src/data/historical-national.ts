import { canonicalTeam } from "./compute";
import type { GroupDef, Match, Stage } from "./matches";
import { recentEditions, type CompactEdition } from "./recent-national";
import { nationalTournaments } from "./nations";
import { africa2004Groups, africa2004Matches, africa2004Source } from "./africa-2004";

/** Edición histórica que la persona usuaria puede incorporar explícitamente a sus partidos privados. */
export type HistoricalEdition = {
  id: string;
  tournamentId: string;
  label: string;
  name: string;
  source: string;
  /** Nombre visible de la fuente; si falta, es RSSSF. */
  sourceName?: string;
  hosts: string[];
  groups: GroupDef[];
  matches: Match[];
};

/**
 * Resultados verificados en RSSSF. Son datos de referencia: no se escriben hasta que
 * la persona usuaria solicita explícitamente la carga de la edición correspondiente.
 */
const curatedEditions: HistoricalEdition[] = [
  {
    id: "copa-africa-2004",
    tournamentId: "copa-africa",
    label: "2004",
    name: "África 2004",
    source: africa2004Source,
    hosts: ["Túnez"],
    groups: africa2004Groups,
    matches: africa2004Matches,
  },
{
    "id": "copa-africa-2006",
    "tournamentId": "copa-africa",
    "label": "2006",
    "name": "África 2006",
    "source": "https://rsssf.org/tables/06a.html",
    "hosts": [
      "Egipto"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Egipto",
          "Costa de Marfil",
          "Marruecos",
          "Libia"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Camerún",
          "RD Congo",
          "Angola",
          "Togo"
        ]
      },
      {
        "name": "C",
        "teams": [
          "Guinea",
          "Túnez",
          "Zambia",
          "Sudáfrica"
        ]
      },
      {
        "name": "D",
        "teams": [
          "Nigeria",
          "Senegal",
          "Ghana",
          "Zimbabue"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Egipto",
        "away": "Libia",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-20"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Marruecos",
        "away": "Costa de Marfil",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-21"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Libia",
        "away": "Costa de Marfil",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-24"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Egipto",
        "away": "Marruecos",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-24"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Egipto",
        "away": "Costa de Marfil",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-28"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Libia",
        "away": "Marruecos",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-28"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Camerún",
        "away": "Angola",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-21"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Togo",
        "away": "RD Congo",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-21"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Angola",
        "away": "RD Congo",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-25"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Camerún",
        "away": "Togo",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-25"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Angola",
        "away": "Togo",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-29"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Camerún",
        "away": "RD Congo",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-29"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Túnez",
        "away": "Zambia",
        "home_goals": 4,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-22"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Sudáfrica",
        "away": "Guinea",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-22"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Zambia",
        "away": "Guinea",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-26"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Túnez",
        "away": "Sudáfrica",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-26"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Túnez",
        "away": "Guinea",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-30"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Zambia",
        "away": "Sudáfrica",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-30"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Nigeria",
        "away": "Ghana",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-23"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Zimbabue",
        "away": "Senegal",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-23"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Ghana",
        "away": "Senegal",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-27"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Nigeria",
        "away": "Zimbabue",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-27"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Nigeria",
        "away": "Senegal",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-31"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Ghana",
        "away": "Zimbabue",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-01-31"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Egipto",
        "away": "RD Congo",
        "home_goals": 4,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-02-03"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Guinea",
        "away": "Senegal",
        "home_goals": 2,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-02-03"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Camerún",
        "away": "Costa de Marfil",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": 11,
        "away_pens": 12,
        "extra_time": true,
        "played_on": "2006-02-04"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Nigeria",
        "away": "Túnez",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": 6,
        "away_pens": 5,
        "extra_time": true,
        "played_on": "2006-02-04"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Egipto",
        "away": "Senegal",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-02-07"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Costa de Marfil",
        "away": "Nigeria",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-02-07"
      },
      {
        "stage": "third",
        "group_name": null,
        "home": "Senegal",
        "away": "Nigeria",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-02-09"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Egipto",
        "away": "Costa de Marfil",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": 4,
        "away_pens": 2,
        "extra_time": true,
        "played_on": "2006-02-10"
      }
    ]
  },
  {
    "id": "mundial-2006",
    "tournamentId": "mundial",
    "label": "2006",
    "name": "Mundial 2006",
    "source": "https://www.rsssf.org/tables/2006f.html",
    "hosts": [
      "Alemania"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Alemania",
          "Ecuador",
          "Polonia",
          "Costa Rica"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Inglaterra",
          "Suecia",
          "Paraguay",
          "Trinidad y Tobago"
        ]
      },
      {
        "name": "C",
        "teams": [
          "Argentina",
          "Países Bajos",
          "Costa de Marfil",
          "Serbia y Montenegro"
        ]
      },
      {
        "name": "D",
        "teams": [
          "Portugal",
          "México",
          "Angola",
          "Irán"
        ]
      },
      {
        "name": "E",
        "teams": [
          "Italia",
          "Ghana",
          "República Checa",
          "Estados Unidos"
        ]
      },
      {
        "name": "F",
        "teams": [
          "Brasil",
          "Australia",
          "Croacia",
          "Japón"
        ]
      },
      {
        "name": "G",
        "teams": [
          "Suiza",
          "Francia",
          "Corea del Sur",
          "Togo"
        ]
      },
      {
        "name": "H",
        "teams": [
          "España",
          "Ucrania",
          "Túnez",
          "Arabia Saudita"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Alemania",
        "away": "Costa Rica",
        "home_goals": 4,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-09"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Polonia",
        "away": "Ecuador",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-09"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Alemania",
        "away": "Polonia",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-14"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Ecuador",
        "away": "Costa Rica",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-15"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Costa Rica",
        "away": "Polonia",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-20"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Ecuador",
        "away": "Alemania",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-20"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Inglaterra",
        "away": "Paraguay",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-10"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Trinidad y Tobago",
        "away": "Suecia",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-10"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Inglaterra",
        "away": "Trinidad y Tobago",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-15"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Suecia",
        "away": "Paraguay",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-15"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Paraguay",
        "away": "Trinidad y Tobago",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-20"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Suecia",
        "away": "Inglaterra",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-20"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Argentina",
        "away": "Costa de Marfil",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-10"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Serbia y Montenegro",
        "away": "Países Bajos",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-11"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Argentina",
        "away": "Serbia y Montenegro",
        "home_goals": 6,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-16"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Países Bajos",
        "away": "Costa de Marfil",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-16"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Países Bajos",
        "away": "Argentina",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-21"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Costa de Marfil",
        "away": "Serbia y Montenegro",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-21"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "México",
        "away": "Irán",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-11"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Angola",
        "away": "Portugal",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-11"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "México",
        "away": "Angola",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-16"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Portugal",
        "away": "Irán",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-17"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Portugal",
        "away": "México",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-21"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Irán",
        "away": "Angola",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-21"
      },
      {
        "stage": "group",
        "group_name": "E",
        "home": "Estados Unidos",
        "away": "República Checa",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-12"
      },
      {
        "stage": "group",
        "group_name": "E",
        "home": "Italia",
        "away": "Ghana",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-12"
      },
      {
        "stage": "group",
        "group_name": "E",
        "home": "República Checa",
        "away": "Ghana",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-17"
      },
      {
        "stage": "group",
        "group_name": "E",
        "home": "Italia",
        "away": "Estados Unidos",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-17"
      },
      {
        "stage": "group",
        "group_name": "E",
        "home": "República Checa",
        "away": "Italia",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-22"
      },
      {
        "stage": "group",
        "group_name": "E",
        "home": "Ghana",
        "away": "Estados Unidos",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-22"
      },
      {
        "stage": "group",
        "group_name": "F",
        "home": "Australia",
        "away": "Japón",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-12"
      },
      {
        "stage": "group",
        "group_name": "F",
        "home": "Brasil",
        "away": "Croacia",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-13"
      },
      {
        "stage": "group",
        "group_name": "F",
        "home": "Japón",
        "away": "Croacia",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-18"
      },
      {
        "stage": "group",
        "group_name": "F",
        "home": "Brasil",
        "away": "Australia",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-18"
      },
      {
        "stage": "group",
        "group_name": "F",
        "home": "Croacia",
        "away": "Australia",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-22"
      },
      {
        "stage": "group",
        "group_name": "F",
        "home": "Japón",
        "away": "Brasil",
        "home_goals": 1,
        "away_goals": 4,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-22"
      },
      {
        "stage": "group",
        "group_name": "G",
        "home": "Corea del Sur",
        "away": "Togo",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-13"
      },
      {
        "stage": "group",
        "group_name": "G",
        "home": "Francia",
        "away": "Suiza",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-13"
      },
      {
        "stage": "group",
        "group_name": "G",
        "home": "Francia",
        "away": "Corea del Sur",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-18"
      },
      {
        "stage": "group",
        "group_name": "G",
        "home": "Togo",
        "away": "Suiza",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-19"
      },
      {
        "stage": "group",
        "group_name": "G",
        "home": "Togo",
        "away": "Francia",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-23"
      },
      {
        "stage": "group",
        "group_name": "G",
        "home": "Suiza",
        "away": "Corea del Sur",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-23"
      },
      {
        "stage": "group",
        "group_name": "H",
        "home": "España",
        "away": "Ucrania",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-14"
      },
      {
        "stage": "group",
        "group_name": "H",
        "home": "Túnez",
        "away": "Arabia Saudita",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-14"
      },
      {
        "stage": "group",
        "group_name": "H",
        "home": "Arabia Saudita",
        "away": "Ucrania",
        "home_goals": 0,
        "away_goals": 4,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-19"
      },
      {
        "stage": "group",
        "group_name": "H",
        "home": "España",
        "away": "Túnez",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-19"
      },
      {
        "stage": "group",
        "group_name": "H",
        "home": "Arabia Saudita",
        "away": "España",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-23"
      },
      {
        "stage": "group",
        "group_name": "H",
        "home": "Ucrania",
        "away": "Túnez",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-23"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "Alemania",
        "away": "Suecia",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-24"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "Argentina",
        "away": "México",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": true,
        "played_on": "2006-06-24"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "Inglaterra",
        "away": "Ecuador",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-25"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "Portugal",
        "away": "Países Bajos",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-25"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "Italia",
        "away": "Australia",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-26"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "Suiza",
        "away": "Ucrania",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": 0,
        "away_pens": 3,
        "extra_time": true,
        "played_on": "2006-06-26"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "Brasil",
        "away": "Ghana",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-27"
      },
      {
        "stage": "r16",
        "group_name": null,
        "home": "España",
        "away": "Francia",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-27"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Alemania",
        "away": "Argentina",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": 4,
        "away_pens": 2,
        "extra_time": true,
        "played_on": "2006-06-30"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Italia",
        "away": "Ucrania",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-06-30"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Inglaterra",
        "away": "Portugal",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": 1,
        "away_pens": 3,
        "extra_time": true,
        "played_on": "2006-07-01"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Brasil",
        "away": "Francia",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-07-01"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Alemania",
        "away": "Italia",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": true,
        "played_on": "2006-07-04"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Portugal",
        "away": "Francia",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-07-05"
      },
      {
        "stage": "third",
        "group_name": null,
        "home": "Alemania",
        "away": "Portugal",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2006-07-08"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Italia",
        "away": "Francia",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": 5,
        "away_pens": 3,
        "extra_time": true,
        "played_on": "2006-07-09"
      }
    ]
  },
  {
    "id": "copa-america-2007",
    "tournamentId": "copa-america",
    "label": "2007",
    "name": "Copa América 2007",
    "source": "https://rsssf.org/tables/2007sa.html",
    "hosts": [
      "Venezuela"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Venezuela",
          "Perú",
          "Uruguay",
          "Bolivia"
        ]
      },
      {
        "name": "B",
        "teams": [
          "México",
          "Brasil",
          "Chile",
          "Ecuador"
        ]
      },
      {
        "name": "C",
        "teams": [
          "Argentina",
          "Paraguay",
          "Colombia",
          "Estados Unidos"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Uruguay",
        "away": "Perú",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-26"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Venezuela",
        "away": "Bolivia",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-26"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Bolivia",
        "away": "Uruguay",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-30"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Venezuela",
        "away": "Perú",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-30"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Perú",
        "away": "Bolivia",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-03"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Venezuela",
        "away": "Uruguay",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-03"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Ecuador",
        "away": "Chile",
        "home_goals": 2,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-27"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Brasil",
        "away": "México",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-27"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Brasil",
        "away": "Chile",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-01"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "México",
        "away": "Ecuador",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-01"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "México",
        "away": "Chile",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-04"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Brasil",
        "away": "Ecuador",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-04"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Paraguay",
        "away": "Colombia",
        "home_goals": 5,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-28"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Argentina",
        "away": "Estados Unidos",
        "home_goals": 4,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-28"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Estados Unidos",
        "away": "Paraguay",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-02"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Argentina",
        "away": "Colombia",
        "home_goals": 4,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-02"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Colombia",
        "away": "Estados Unidos",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-05"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Argentina",
        "away": "Paraguay",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-05"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Venezuela",
        "away": "Uruguay",
        "home_goals": 1,
        "away_goals": 4,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-07"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Chile",
        "away": "Brasil",
        "home_goals": 1,
        "away_goals": 6,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-07"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "México",
        "away": "Paraguay",
        "home_goals": 6,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-08"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Argentina",
        "away": "Perú",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-08"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Uruguay",
        "away": "Brasil",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": 4,
        "away_pens": 5,
        "extra_time": false,
        "played_on": "2007-07-10"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "México",
        "away": "Argentina",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-11"
      },
      {
        "stage": "third",
        "group_name": null,
        "home": "Uruguay",
        "away": "México",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-14"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Brasil",
        "away": "Argentina",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-15"
      }
    ]
  },
  {
    "id": "copa-asiatica-2007",
    "tournamentId": "copa-asiatica",
    "label": "2007",
    "name": "Copa Asiática 2007",
    "source": "https://rsssf.org/tables/07asch.html",
    "hosts": [
      "Indonesia",
      "Malasia",
      "Tailandia",
      "Vietnam"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Irak",
          "Australia",
          "Tailandia",
          "Omán"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Japón",
          "Vietnam",
          "Emiratos Árabes Unidos",
          "Catar"
        ]
      },
      {
        "name": "C",
        "teams": [
          "Irán",
          "Uzbekistán",
          "China",
          "Malasia"
        ]
      },
      {
        "name": "D",
        "teams": [
          "Arabia Saudita",
          "Corea del Sur",
          "Indonesia",
          "Baréin"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Tailandia",
        "away": "Irak",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-07"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Australia",
        "away": "Omán",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-08"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Tailandia",
        "away": "Omán",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-12"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Irak",
        "away": "Australia",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-13"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Tailandia",
        "away": "Australia",
        "home_goals": 0,
        "away_goals": 4,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-16"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Omán",
        "away": "Irak",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-16"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Vietnam",
        "away": "Emiratos Árabes Unidos",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-08"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Japón",
        "away": "Catar",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-09"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Vietnam",
        "away": "Catar",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-12"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Emiratos Árabes Unidos",
        "away": "Japón",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-13"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Vietnam",
        "away": "Japón",
        "home_goals": 1,
        "away_goals": 4,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-16"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Catar",
        "away": "Emiratos Árabes Unidos",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-16"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Malasia",
        "away": "China",
        "home_goals": 1,
        "away_goals": 5,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-10"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Irán",
        "away": "Uzbekistán",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-11"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Malasia",
        "away": "Uzbekistán",
        "home_goals": 0,
        "away_goals": 5,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-14"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "China",
        "away": "Irán",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-15"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Malasia",
        "away": "Irán",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-18"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Uzbekistán",
        "away": "China",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-18"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Indonesia",
        "away": "Baréin",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-10"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Corea del Sur",
        "away": "Arabia Saudita",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-11"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Indonesia",
        "away": "Arabia Saudita",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-14"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Baréin",
        "away": "Corea del Sur",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-15"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Indonesia",
        "away": "Corea del Sur",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-18"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Arabia Saudita",
        "away": "Baréin",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-18"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Irak",
        "away": "Vietnam",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-21"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Japón",
        "away": "Australia",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": 4,
        "away_pens": 3,
        "extra_time": true,
        "played_on": "2007-07-21"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Irán",
        "away": "Corea del Sur",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": 2,
        "away_pens": 4,
        "extra_time": true,
        "played_on": "2007-07-22"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Arabia Saudita",
        "away": "Uzbekistán",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-22"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Irak",
        "away": "Corea del Sur",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": 4,
        "away_pens": 3,
        "extra_time": true,
        "played_on": "2007-07-25"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Japón",
        "away": "Arabia Saudita",
        "home_goals": 2,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-25"
      },
      {
        "stage": "third",
        "group_name": null,
        "home": "Corea del Sur",
        "away": "Japón",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": 6,
        "away_pens": 5,
        "extra_time": true,
        "played_on": "2007-07-28"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Irak",
        "away": "Arabia Saudita",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-07-29"
      }
    ]
  },
  {
    "id": "concacaf-2007",
    "tournamentId": "concacaf",
    "label": "2007",
    "name": "Copa Oro 2007",
    "source": "https://rsssf.org/tables/07gc.html",
    "hosts": [
      "Estados Unidos"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Canadá",
          "Costa Rica",
          "Guadalupe",
          "Haití"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Estados Unidos",
          "Guatemala",
          "El Salvador",
          "Trinidad y Tobago"
        ]
      },
      {
        "name": "C",
        "teams": [
          "Honduras",
          "México",
          "Panamá",
          "Cuba"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Canadá",
        "away": "Costa Rica",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-06"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Haití",
        "away": "Guadalupe",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-06"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Canadá",
        "away": "Guadalupe",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-09"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Haití",
        "away": "Costa Rica",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-09"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Guadalupe",
        "away": "Costa Rica",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-11"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Haití",
        "away": "Canadá",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-11"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Estados Unidos",
        "away": "Guatemala",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-07"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "El Salvador",
        "away": "Trinidad y Tobago",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-07"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Guatemala",
        "away": "El Salvador",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-09"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Estados Unidos",
        "away": "Trinidad y Tobago",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-09"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Estados Unidos",
        "away": "El Salvador",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-12"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Guatemala",
        "away": "Trinidad y Tobago",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-12"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Panamá",
        "away": "Honduras",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-08"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "México",
        "away": "Cuba",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-08"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Honduras",
        "away": "México",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-10"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Panamá",
        "away": "Cuba",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-10"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Cuba",
        "away": "Honduras",
        "home_goals": 0,
        "away_goals": 5,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-13"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "México",
        "away": "Panamá",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-13"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Canadá",
        "away": "Guatemala",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-16"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Estados Unidos",
        "away": "Panamá",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-16"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Costa Rica",
        "away": "México",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": true,
        "played_on": "2007-06-17"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Honduras",
        "away": "Guadalupe",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-17"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Canadá",
        "away": "Estados Unidos",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-21"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Guadalupe",
        "away": "México",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-21"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Estados Unidos",
        "away": "México",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-06-24"
      }
    ]
  },
  {
    "id": "copa-africa-2008",
    "tournamentId": "copa-africa",
    "label": "2008",
    "name": "África 2008",
    "source": "https://rsssf.org/tables/08a.html",
    "hosts": [
      "Ghana"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Ghana",
          "Guinea",
          "Marruecos",
          "Namibia"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Costa de Marfil",
          "Nigeria",
          "Malí",
          "Benín"
        ]
      },
      {
        "name": "C",
        "teams": [
          "Egipto",
          "Camerún",
          "Zambia",
          "Sudán"
        ]
      },
      {
        "name": "D",
        "teams": [
          "Túnez",
          "Angola",
          "Senegal",
          "Sudáfrica"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Ghana",
        "away": "Guinea",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-20"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Namibia",
        "away": "Marruecos",
        "home_goals": 1,
        "away_goals": 5,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-21"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Guinea",
        "away": "Marruecos",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-24"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Ghana",
        "away": "Namibia",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-24"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Guinea",
        "away": "Namibia",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-28"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Ghana",
        "away": "Marruecos",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-28"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Nigeria",
        "away": "Costa de Marfil",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-21"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Malí",
        "away": "Benín",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-21"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Costa de Marfil",
        "away": "Benín",
        "home_goals": 4,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-25"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Nigeria",
        "away": "Malí",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-25"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Costa de Marfil",
        "away": "Malí",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-29"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Nigeria",
        "away": "Benín",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-29"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Egipto",
        "away": "Camerún",
        "home_goals": 4,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-22"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Sudán",
        "away": "Zambia",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-22"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Camerún",
        "away": "Zambia",
        "home_goals": 5,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-26"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Egipto",
        "away": "Sudán",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-26"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Camerún",
        "away": "Sudán",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-30"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Egipto",
        "away": "Zambia",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-30"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Túnez",
        "away": "Senegal",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-23"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Sudáfrica",
        "away": "Angola",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-23"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Senegal",
        "away": "Angola",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-27"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Túnez",
        "away": "Sudáfrica",
        "home_goals": 3,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-27"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Senegal",
        "away": "Sudáfrica",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-31"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Túnez",
        "away": "Angola",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-01-31"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Ghana",
        "away": "Nigeria",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-02-03"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Costa de Marfil",
        "away": "Guinea",
        "home_goals": 5,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-02-03"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Egipto",
        "away": "Angola",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-02-04"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Túnez",
        "away": "Camerún",
        "home_goals": 2,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": true,
        "played_on": "2008-02-04"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Ghana",
        "away": "Camerún",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-02-07"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Costa de Marfil",
        "away": "Egipto",
        "home_goals": 1,
        "away_goals": 4,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-02-07"
      },
      {
        "stage": "third",
        "group_name": null,
        "home": "Ghana",
        "away": "Costa de Marfil",
        "home_goals": 4,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-02-09"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Camerún",
        "away": "Egipto",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-02-10"
      }
    ]
  },
  {
    "id": "eurocopa-2008",
    "tournamentId": "eurocopa",
    "label": "2008",
    "name": "Eurocopa 2008",
    "source": "https://rsssf.org/tables/08e.html",
    "hosts": [
      "Austria",
      "Suiza"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Portugal",
          "Turquía",
          "República Checa",
          "Suiza"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Croacia",
          "Alemania",
          "Austria",
          "Polonia"
        ]
      },
      {
        "name": "C",
        "teams": [
          "Países Bajos",
          "Italia",
          "Rumania",
          "Francia"
        ]
      },
      {
        "name": "D",
        "teams": [
          "España",
          "Rusia",
          "Suecia",
          "Grecia"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Suiza",
        "away": "República Checa",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-07"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Portugal",
        "away": "Turquía",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-07"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "República Checa",
        "away": "Portugal",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-11"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Suiza",
        "away": "Turquía",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-11"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Suiza",
        "away": "Portugal",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-15"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Turquía",
        "away": "República Checa",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-15"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Austria",
        "away": "Croacia",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-08"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Alemania",
        "away": "Polonia",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-08"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Croacia",
        "away": "Alemania",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-12"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Austria",
        "away": "Polonia",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-12"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Austria",
        "away": "Alemania",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-16"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Polonia",
        "away": "Croacia",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-16"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Rumania",
        "away": "Francia",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-09"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Países Bajos",
        "away": "Italia",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-09"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Italia",
        "away": "Rumania",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-13"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Países Bajos",
        "away": "Francia",
        "home_goals": 4,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-13"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Francia",
        "away": "Italia",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-17"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Países Bajos",
        "away": "Rumania",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-17"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "España",
        "away": "Rusia",
        "home_goals": 4,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-10"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Grecia",
        "away": "Suecia",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-10"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Suecia",
        "away": "España",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-14"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Grecia",
        "away": "Rusia",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-14"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Grecia",
        "away": "España",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-18"
      },
      {
        "stage": "group",
        "group_name": "D",
        "home": "Rusia",
        "away": "Suecia",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-18"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Portugal",
        "away": "Alemania",
        "home_goals": 2,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-19"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Croacia",
        "away": "Turquía",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": 1,
        "away_pens": 3,
        "extra_time": true,
        "played_on": "2008-06-20"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Países Bajos",
        "away": "Rusia",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": true,
        "played_on": "2008-06-21"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "España",
        "away": "Italia",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": 4,
        "away_pens": 2,
        "extra_time": true,
        "played_on": "2008-06-22"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Alemania",
        "away": "Turquía",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-25"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Rusia",
        "away": "España",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-26"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Alemania",
        "away": "España",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-29"
      }
    ]
  },
  {
    "id": "copa-oceania-2008",
    "tournamentId": "copa-oceania",
    "label": "2008",
    "name": "Oceanía 2008",
    "source": "https://rsssf.org/tables/08oc.html",
    "hosts": [
      "Nueva Zelanda",
      "Nueva Caledonia",
      "Fiyi",
      "Vanuatu"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Nueva Zelanda",
          "Nueva Caledonia",
          "Fiyi",
          "Vanuatu"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Fiyi",
        "away": "Nueva Zelanda",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-10-17"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Vanuatu",
        "away": "Nueva Zelanda",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-11-17"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Fiyi",
        "away": "Nueva Caledonia",
        "home_goals": 3,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-11-17"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Nueva Zelanda",
        "away": "Vanuatu",
        "home_goals": 4,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-11-21"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Nueva Caledonia",
        "away": "Fiyi",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2007-11-21"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Vanuatu",
        "away": "Nueva Caledonia",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-14"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Nueva Caledonia",
        "away": "Vanuatu",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-06-21"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Fiyi",
        "away": "Vanuatu",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-09-06"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Nueva Caledonia",
        "away": "Nueva Zelanda",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-09-06"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Vanuatu",
        "away": "Fiyi",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-09-10"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Nueva Zelanda",
        "away": "Nueva Caledonia",
        "home_goals": 3,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-09-10"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Nueva Zelanda",
        "away": "Fiyi",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2008-11-19"
      }
    ]
  },
  {
    "id": "concacaf-2009",
    "tournamentId": "concacaf",
    "label": "2009",
    "name": "Copa Oro 2009",
    "source": "https://rsssf.org/tables/09gc.html",
    "hosts": [
      "Estados Unidos"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "Canadá",
          "Costa Rica",
          "Jamaica",
          "El Salvador"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Estados Unidos",
          "Honduras",
          "Haití",
          "Granada"
        ]
      },
      {
        "name": "C",
        "teams": [
          "México",
          "Guadalupe",
          "Panamá",
          "Nicaragua"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Canadá",
        "away": "Jamaica",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-03"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Costa Rica",
        "away": "El Salvador",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-03"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Jamaica",
        "away": "Costa Rica",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-07"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "El Salvador",
        "away": "Canadá",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-07"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Costa Rica",
        "away": "Canadá",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-10"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "El Salvador",
        "away": "Jamaica",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-10"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Honduras",
        "away": "Haití",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-04"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Granada",
        "away": "Estados Unidos",
        "home_goals": 0,
        "away_goals": 4,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-04"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Haití",
        "away": "Granada",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-08"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Estados Unidos",
        "away": "Honduras",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-08"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Estados Unidos",
        "away": "Haití",
        "home_goals": 2,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-11"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Honduras",
        "away": "Granada",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-11"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Panamá",
        "away": "Guadalupe",
        "home_goals": 1,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-05"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Nicaragua",
        "away": "México",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-05"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Guadalupe",
        "away": "Nicaragua",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-09"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "México",
        "away": "Panamá",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-09"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "Panamá",
        "away": "Nicaragua",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-12"
      },
      {
        "stage": "group",
        "group_name": "C",
        "home": "México",
        "away": "Guadalupe",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-12"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Canadá",
        "away": "Honduras",
        "home_goals": 0,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-18"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Estados Unidos",
        "away": "Panamá",
        "home_goals": 2,
        "away_goals": 1,
        "home_pens": null,
        "away_pens": null,
        "extra_time": true,
        "played_on": "2009-07-18"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "Guadalupe",
        "away": "Costa Rica",
        "home_goals": 1,
        "away_goals": 5,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-19"
      },
      {
        "stage": "qf",
        "group_name": null,
        "home": "México",
        "away": "Haití",
        "home_goals": 4,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-19"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Estados Unidos",
        "away": "Honduras",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-23"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "México",
        "away": "Costa Rica",
        "home_goals": 1,
        "away_goals": 1,
        "home_pens": 5,
        "away_pens": 3,
        "extra_time": true,
        "played_on": "2009-07-23"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Estados Unidos",
        "away": "México",
        "home_goals": 0,
        "away_goals": 5,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-07-26"
      }
    ]
  },
  {
    "id": "confederaciones-2009",
    "tournamentId": "confederaciones",
    "label": "2009",
    "name": "Confederaciones 2009",
    "source": "https://www.rsssf.org/tablesi/intconcup09.html",
    "hosts": [
      "Sudáfrica"
    ],
    "groups": [
      {
        "name": "A",
        "teams": [
          "España",
          "Sudáfrica",
          "Irak",
          "Nueva Zelanda"
        ]
      },
      {
        "name": "B",
        "teams": [
          "Brasil",
          "Estados Unidos",
          "Italia",
          "Egipto"
        ]
      }
    ],
    "matches": [
      {
        "stage": "group",
        "group_name": "A",
        "home": "Sudáfrica",
        "away": "Irak",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-14"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Nueva Zelanda",
        "away": "España",
        "home_goals": 0,
        "away_goals": 5,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-14"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "España",
        "away": "Irak",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-17"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Sudáfrica",
        "away": "Nueva Zelanda",
        "home_goals": 2,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-17"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Irak",
        "away": "Nueva Zelanda",
        "home_goals": 0,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-20"
      },
      {
        "stage": "group",
        "group_name": "A",
        "home": "Sudáfrica",
        "away": "España",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-20"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Brasil",
        "away": "Egipto",
        "home_goals": 4,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-15"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Estados Unidos",
        "away": "Italia",
        "home_goals": 1,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-15"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Estados Unidos",
        "away": "Brasil",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-18"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Egipto",
        "away": "Italia",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-18"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Egipto",
        "away": "Estados Unidos",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-21"
      },
      {
        "stage": "group",
        "group_name": "B",
        "home": "Italia",
        "away": "Brasil",
        "home_goals": 0,
        "away_goals": 3,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-21"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "España",
        "away": "Estados Unidos",
        "home_goals": 0,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-24"
      },
      {
        "stage": "sf",
        "group_name": null,
        "home": "Brasil",
        "away": "Sudáfrica",
        "home_goals": 1,
        "away_goals": 0,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-25"
      },
      {
        "stage": "third",
        "group_name": null,
        "home": "España",
        "away": "Sudáfrica",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": true,
        "played_on": "2009-06-28"
      },
      {
        "stage": "final",
        "group_name": null,
        "home": "Brasil",
        "away": "Estados Unidos",
        "home_goals": 3,
        "away_goals": 2,
        "home_pens": null,
        "away_pens": null,
        "extra_time": false,
        "played_on": "2009-06-28"
      }
    ]
  }
];

const stageCodes: Record<string, Stage> = { g: "group", r16: "r16", qf: "qf", sf: "sf", third: "third", final: "final" };

function parseRow(row: string): Match {
  const [date = "", stage = "", group = "", home = "", hg, ag, away = "", hp, ap, et] = row.split("|");
  return {
    stage: stageCodes[stage] ?? "group",
    group_name: group || null,
    home,
    away,
    home_goals: Number(hg),
    away_goals: Number(ag),
    home_pens: hp ? Number(hp) : null,
    away_pens: ap ? Number(ap) : null,
    extra_time: et === "1",
    played_on: date,
  };
}

/** Sedes y nombre salen del palmarés oficial, para no repetir el dato en dos lugares. */
function expandEdition(edition: CompactEdition): HistoricalEdition {
  const official = nationalTournaments.find((t) => t.id === edition.tournamentId)?.editions.find((e) => e.label === edition.label);
  return {
    id: `${edition.tournamentId}-${edition.label}`,
    tournamentId: edition.tournamentId,
    label: edition.label,
    name: edition.name,
    source: "https://github.com/martj42/international_results",
    sourceName: "martj42/international_results",
    hosts: official?.hosts ?? [],
    groups: Object.entries(edition.groups).map(([name, teams]) => ({ name, teams })),
    matches: edition.rows.map(parseRow),
  };
}

export const historicalEditions: HistoricalEdition[] = [...curatedEditions, ...recentEditions.map(expandEdition)];


export function historicalEditionFor(tournamentId: string, label: string): HistoricalEdition | undefined {
  return historicalEditions.find((edition) => edition.tournamentId === tournamentId && edition.label === label);
}

const pairKey = (match: Match) => [canonicalTeam(match.home), canonicalTeam(match.away)].sort().join("|");

/**
 * Conserva cualquier cruce ya cargado, incluso con otro marcador, fecha u orientación.
 * El conteo por cruce permite liguillas de ida y vuelta sin confundir sus dos partidos.
 */
export function missingEditionMatches(existing: readonly Match[], historical: readonly Match[]): Match[] {
  const existingCounts = new Map<string, number>();
  for (const saved of existing) {
    const key = `${saved.stage}|${pairKey(saved)}`;
    existingCounts.set(key, (existingCounts.get(key) ?? 0) + 1);
  }
  const seen = new Map<string, number>();
  return historical.filter((candidate) => {
    if (candidate.stage === "final" || candidate.stage === "third") {
      return !existing.some((saved) => saved.stage === candidate.stage);
    }
    const key = `${candidate.stage}|${pairKey(candidate)}`;
    const occurrence = seen.get(key) ?? 0;
    seen.set(key, occurrence + 1);
    return occurrence >= (existingCounts.get(key) ?? 0);
  });
}

/** El Mundial ya está cargado: nunca se incluye en esta importación. */
export function historicalImportFor(tournamentId: string, label: string): HistoricalEdition | undefined {
  return tournamentId === "mundial" ? undefined : historicalEditionFor(tournamentId, label);
}
