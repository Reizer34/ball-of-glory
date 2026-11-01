import type { Match } from "./matches";

/**
 * Finales oficiales con partido único decisivo (ganador primero).
 * Formato: torneo | edición | ganador | perdedor | goles | penales | tiempo suplementario (ts) | nota
 * Las ediciones por liguilla, ida y vuelta o sin marcador confirmado no se incluyen.
 */
const rows = `
mundial|1930|Uruguay|Argentina|4-2
mundial|1934|Italia|Checoslovaquia|2-1||ts
mundial|1938|Italia|Hungría|4-2
mundial|1954|Alemania Federal|Hungría|3-2
mundial|1958|Brasil|Suecia|5-2
mundial|1962|Brasil|Checoslovaquia|3-1
mundial|1966|Inglaterra|Alemania Federal|4-2||ts
mundial|1970|Brasil|Italia|4-1
mundial|1974|Alemania Federal|Países Bajos|2-1
mundial|1978|Argentina|Países Bajos|3-1||ts
mundial|1982|Italia|Alemania Federal|3-1
mundial|1986|Argentina|Alemania Federal|3-2
mundial|1990|Alemania Federal|Argentina|1-0
mundial|1994|Brasil|Italia|0-0|3-2|ts
mundial|1998|Francia|Brasil|3-0
mundial|2002|Brasil|Alemania|2-0
mundial|2006|Italia|Francia|1-1|5-3|ts
mundial|2010|España|Países Bajos|1-0||ts
mundial|2014|Alemania|Argentina|1-0||ts
mundial|2018|Francia|Croacia|4-2
mundial|2022|Argentina|Francia|3-3|4-2|ts
eurocopa|1960|Unión Soviética|Yugoslavia|2-1||ts
eurocopa|1964|España|Unión Soviética|2-1
eurocopa|1968|Italia|Yugoslavia|2-0|||Partido de desempate tras el 1-1 inicial
eurocopa|1972|Alemania Federal|Unión Soviética|3-0
eurocopa|1976|Checoslovaquia|Alemania Federal|2-2|5-3|ts
eurocopa|1980|Alemania Federal|Bélgica|2-1
eurocopa|1984|Francia|España|2-0
eurocopa|1988|Países Bajos|Unión Soviética|2-0
eurocopa|1992|Dinamarca|Alemania|2-0
eurocopa|1996|Alemania|República Checa|2-1||ts|Gol de oro
eurocopa|2000|Francia|Italia|2-1||ts|Gol de oro
eurocopa|2004|Grecia|Portugal|1-0
eurocopa|2008|España|Alemania|1-0
eurocopa|2012|España|Italia|4-0
eurocopa|2016|Portugal|Francia|1-0||ts
eurocopa|2020|Italia|Inglaterra|1-1|3-2|ts
eurocopa|2024|España|Inglaterra|2-1
copa-america|1987|Uruguay|Chile|1-0
copa-america|1993|Argentina|México|2-1
copa-america|1995|Uruguay|Brasil|1-1|5-3
copa-america|1997|Brasil|Bolivia|3-1
copa-america|1999|Brasil|Uruguay|3-0
copa-america|2001|Colombia|México|1-0
copa-america|2004|Brasil|Argentina|2-2|4-2
copa-america|2007|Brasil|Argentina|3-0
copa-america|2011|Uruguay|Paraguay|3-0
copa-america|2015|Chile|Argentina|0-0|4-1|ts
copa-america|2016|Chile|Argentina|0-0|4-2|ts
copa-america|2019|Brasil|Perú|3-1
copa-america|2021|Argentina|Brasil|1-0
copa-america|2024|Argentina|Colombia|1-0||ts
copa-asiatica|1972|Irán|Corea del Sur|2-1||ts
copa-asiatica|1976|Irán|Kuwait|1-0
copa-asiatica|1980|Kuwait|Corea del Sur|3-0
copa-asiatica|1984|Arabia Saudita|China|2-0
copa-asiatica|1988|Arabia Saudita|Corea del Sur|0-0|4-3|ts
copa-asiatica|1992|Japón|Arabia Saudita|1-0
copa-asiatica|1996|Arabia Saudita|Emiratos Árabes Unidos|0-0|4-2|ts
copa-asiatica|2000|Japón|Arabia Saudita|1-0
copa-asiatica|2004|Japón|China|3-1
copa-asiatica|2007|Irak|Arabia Saudita|1-0
copa-asiatica|2011|Japón|Australia|1-0||ts
copa-asiatica|2015|Australia|Corea del Sur|2-1||ts
copa-asiatica|2019|Catar|Japón|3-1
copa-asiatica|2023|Catar|Jordania|3-1
copa-africa|1957|Egipto|Etiopía|4-0
copa-africa|1962|Etiopía|Egipto|4-2||ts
copa-africa|1963|Ghana|Sudán|3-0
copa-africa|1965|Ghana|Túnez|3-2||ts
copa-africa|1968|RD Congo|Ghana|1-0
copa-africa|1970|Sudán|Ghana|1-0
copa-africa|1972|Congo|Malí|3-2
copa-africa|1974|RD Congo|Zambia|2-0|||Partido de desempate tras el 2-2 inicial
copa-africa|1978|Ghana|Uganda|2-0
copa-africa|1980|Nigeria|Argelia|3-0
copa-africa|1982|Ghana|Libia|1-1|7-6|ts
copa-africa|1984|Camerún|Nigeria|3-1
copa-africa|1986|Egipto|Camerún|0-0|5-4|ts
copa-africa|1988|Camerún|Nigeria|1-0
copa-africa|1990|Argelia|Nigeria|1-0
copa-africa|1992|Costa de Marfil|Ghana|0-0|11-10|ts
copa-africa|1994|Nigeria|Zambia|2-1
copa-africa|1996|Sudáfrica|Túnez|2-0
copa-africa|1998|Egipto|Sudáfrica|2-0
copa-africa|2000|Camerún|Nigeria|2-2|4-3|ts
copa-africa|2002|Camerún|Senegal|0-0|3-2|ts
copa-africa|2004|Túnez|Marruecos|2-1
copa-africa|2006|Egipto|Costa de Marfil|0-0|4-2|ts
copa-africa|2008|Egipto|Camerún|1-0
copa-africa|2010|Egipto|Ghana|1-0
copa-africa|2012|Zambia|Costa de Marfil|0-0|8-7|ts
copa-africa|2013|Nigeria|Burkina Faso|1-0
copa-africa|2015|Costa de Marfil|Ghana|0-0|9-8|ts
copa-africa|2017|Camerún|Egipto|2-1
copa-africa|2019|Argelia|Senegal|1-0
copa-africa|2021|Senegal|Egipto|0-0|4-2|ts
copa-africa|2023|Costa de Marfil|Nigeria|2-1
copa-oceania|1973|Nueva Zelanda|Tahití|2-0
copa-oceania|1980|Australia|Tahití|4-2
copa-oceania|1998|Nueva Zelanda|Australia|1-0
copa-oceania|2000|Australia|Nueva Zelanda|2-0
copa-oceania|2002|Nueva Zelanda|Australia|1-0
copa-oceania|2012|Tahití|Nueva Caledonia|1-0
copa-oceania|2016|Nueva Zelanda|Papúa Nueva Guinea|0-0|4-2|ts
copa-oceania|2024|Nueva Zelanda|Vanuatu|3-0
concacaf|1991|Estados Unidos|Honduras|0-0|4-3|ts
concacaf|1993|México|Estados Unidos|4-0
concacaf|1996|México|Brasil|2-0
concacaf|1998|México|Estados Unidos|1-0
concacaf|2000|Canadá|Colombia|2-0
concacaf|2002|Estados Unidos|Costa Rica|2-0
concacaf|2003|México|Brasil|1-0||ts|Gol de oro
concacaf|2005|Estados Unidos|Panamá|0-0|3-1|ts
concacaf|2007|Estados Unidos|México|2-1
concacaf|2009|México|Estados Unidos|5-0
concacaf|2011|México|Estados Unidos|4-2
concacaf|2013|Estados Unidos|Panamá|1-0
concacaf|2015|México|Jamaica|3-1
concacaf|2017|Estados Unidos|Jamaica|2-1
concacaf|2019|México|Estados Unidos|1-0
concacaf|2021|Estados Unidos|México|1-0||ts
concacaf|2023|México|Panamá|1-0
concacaf|2025|México|Estados Unidos|2-1
confederaciones|1992|Argentina|Arabia Saudita|3-1
confederaciones|1995|Dinamarca|Argentina|2-0
confederaciones|1997|Brasil|Australia|6-0
confederaciones|1999|México|Brasil|4-3
confederaciones|2001|Francia|Japón|1-0
confederaciones|2003|Francia|Camerún|1-0||ts|Gol de oro
confederaciones|2005|Brasil|Argentina|4-1
confederaciones|2009|Brasil|Estados Unidos|3-2
confederaciones|2013|Brasil|España|3-0
confederaciones|2017|Alemania|Chile|1-0
`;

export type OfficialFinal = Match & { tournamentId: string; label: string; year: number; note?: string | undefined };

export const officialFinals: OfficialFinal[] = rows.trim().split("\n").map((row) => {
  const [tournamentId = "", label = "", winner = "", loser = "", goals = "0-0", pens = "", et = "", note = ""] = row.split("|");
  const [wg = 0, lg = 0] = goals.split("-").map(Number);
  const [wp, lp] = pens ? pens.split("-").map(Number) : [];
  return {
    tournamentId,
    label,
    year: Number(label.replace(/[^0-9]/g, "")),
    stage: "final",
    group_name: null,
    home: winner,
    away: loser,
    home_goals: wg,
    away_goals: lg,
    home_pens: wp ?? null,
    away_pens: lp ?? null,
    extra_time: et === "ts",
    note: note || undefined,
  };
});

export function officialFinal(tournamentId: string, label: string): OfficialFinal | undefined {
  return officialFinals.find((f) => f.tournamentId === tournamentId && f.label === label);
}
