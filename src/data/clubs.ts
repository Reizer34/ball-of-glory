export type ClubEdition = {
  year: number;
  label: string;
  champion: string | null;
  runnerUp: string | null;
  note?: string | undefined;
};

export type ClubCompetition = {
  id: string;
  name: string;
  shortName: string;
  blurb: string;
  editions: ClubEdition[];
};

function parse(raw: string): ClubEdition[] {
  return raw
    .trim()
    .split("\n")
    .map((row) => {
      const parts = row.split("|").map((s) => s.trim());
      const y = parts[0] ?? "";
      const champ = parts[1] ?? "";
      const runner = parts[2] ?? "";
      const note = parts[3] ?? "";
      return {
        year: Number(y.replace(/[^0-9]/g, "")),
        label: y,
        champion: !champ || champ === "?" ? null : champ,
        runnerUp: !runner || runner === "?" ? null : runner,
        note: note || undefined,
      };
    });
}

const champions = `
1956|Real Madrid|Stade de Reims
1957|Real Madrid|Fiorentina
1958|Real Madrid|Milan
1959|Real Madrid|Stade de Reims
1960|Real Madrid|Eintracht Frankfurt
1961|Benfica|Barcelona
1962|Benfica|Real Madrid
1963|Milan|Benfica
1964|Inter|Real Madrid
1965|Inter|Benfica
1966|Real Madrid|Partizan
1967|Celtic|Inter
1968|Manchester United|Benfica
1969|Milan|Ajax
1970|Feyenoord|Celtic
1971|Ajax|Panathinaikos
1972|Ajax|Inter
1973|Ajax|Juventus
1974|Bayern Múnich|Atlético Madrid
1975|Bayern Múnich|Leeds United
1976|Bayern Múnich|Saint-Étienne
1977|Liverpool|Borussia Mönchengladbach
1978|Liverpool|Club Brujas
1979|Nottingham Forest|Malmö
1980|Nottingham Forest|Hamburgo
1981|Liverpool|Real Madrid
1982|Aston Villa|Bayern Múnich
1983|Hamburgo|Juventus
1984|Liverpool|Roma
1985|Juventus|Liverpool
1986|Steaua de Bucarest|Barcelona
1987|Porto|Bayern Múnich
1988|PSV|Benfica
1989|Milan|Steaua de Bucarest
1990|Milan|Benfica
1991|Estrella Roja|Marsella
1992|Barcelona|Sampdoria
1993|Marsella|Milan
1994|Milan|Barcelona
1995|Ajax|Milan
1996|Juventus|Ajax
1997|Borussia Dortmund|Juventus
1998|Real Madrid|Juventus
1999|Manchester United|Bayern Múnich
2000|Real Madrid|Valencia
2001|Bayern Múnich|Valencia
2002|Real Madrid|Bayer Leverkusen
2003|Milan|Juventus
2004|Porto|Mónaco
2005|Liverpool|Milan
2006|Barcelona|Arsenal
2007|Milan|Liverpool
2008|Manchester United|Chelsea
2009|Barcelona|Manchester United
2010|Inter|Bayern Múnich
2011|Barcelona|Manchester United
2012|Chelsea|Bayern Múnich
2013|Bayern Múnich|Borussia Dortmund
2014|Real Madrid|Atlético Madrid
2015|Barcelona|Juventus
2016|Real Madrid|Atlético Madrid
2017|Real Madrid|Juventus
2018|Real Madrid|Liverpool
2019|Liverpool|Tottenham
2020|Bayern Múnich|PSG
2021|Chelsea|Manchester City
2022|Real Madrid|Liverpool
2023|Manchester City|Inter
2024|Real Madrid|Borussia Dortmund
2025|PSG|Inter
2026|?|?|Resultado por confirmar
`;

const premier = `
1993|Manchester United|Aston Villa
1994|Manchester United|Blackburn Rovers
1995|Blackburn Rovers|Manchester United
1996|Manchester United|Newcastle United
1997|Manchester United|Newcastle United
1998|Arsenal|Manchester United
1999|Manchester United|Arsenal
2000|Manchester United|Arsenal
2001|Manchester United|Arsenal
2002|Arsenal|Liverpool
2003|Manchester United|Arsenal
2004|Arsenal|Chelsea
2005|Chelsea|Arsenal
2006|Chelsea|Manchester United
2007|Manchester United|Chelsea
2008|Manchester United|Chelsea
2009|Manchester United|Liverpool
2010|Chelsea|Manchester United
2011|Manchester United|Chelsea
2012|Manchester City|Manchester United
2013|Manchester United|Manchester City
2014|Manchester City|Liverpool
2015|Chelsea|Manchester City
2016|Leicester City|Arsenal
2017|Chelsea|Tottenham
2018|Manchester City|Manchester United
2019|Manchester City|Liverpool
2020|Liverpool|Manchester City
2021|Manchester City|Manchester United
2022|Manchester City|Liverpool
2023|Manchester City|Arsenal
2024|Manchester City|Arsenal
2025|Liverpool|Arsenal
2026|?|?|Temporada en curso
`;

const faCup = `
1970|Chelsea|Leeds United
1971|Arsenal|Liverpool
1972|Leeds United|Arsenal
1973|Sunderland|Leeds United
1974|Liverpool|Newcastle United
1975|West Ham United|Fulham
1976|Southampton|Manchester United
1977|Manchester United|Liverpool
1978|Ipswich Town|Arsenal
1979|Arsenal|Manchester United
1980|West Ham United|Arsenal
1981|Tottenham|Manchester City
1982|Tottenham|QPR
1983|Manchester United|Brighton
1984|Everton|Watford
1985|Manchester United|Everton
1986|Liverpool|Everton
1987|Coventry City|Tottenham
1988|Wimbledon|Liverpool
1989|Liverpool|Everton
1990|Manchester United|Crystal Palace
1991|Tottenham|Nottingham Forest
1992|Liverpool|Sunderland
1993|Arsenal|Sheffield Wednesday
1994|Manchester United|Chelsea
1995|Everton|Manchester United
1996|Manchester United|Liverpool
1997|Chelsea|Middlesbrough
1998|Arsenal|Newcastle United
1999|Manchester United|Newcastle United
2000|Chelsea|Aston Villa
2001|Liverpool|Arsenal
2002|Arsenal|Chelsea
2003|Arsenal|Southampton
2004|Manchester United|Millwall
2005|Arsenal|Manchester United
2006|Liverpool|West Ham United
2007|Chelsea|Manchester United
2008|Portsmouth|Cardiff City
2009|Chelsea|Everton
2010|Chelsea|Portsmouth
2011|Manchester City|Stoke City
2012|Chelsea|Liverpool
2013|Wigan Athletic|Manchester City
2014|Arsenal|Hull City
2015|Arsenal|Aston Villa
2016|Manchester United|Crystal Palace
2017|Arsenal|Chelsea
2018|Chelsea|Manchester United
2019|Manchester City|Watford
2020|Arsenal|Chelsea
2021|Leicester City|Chelsea
2022|Liverpool|Chelsea
2023|Manchester City|Manchester United
2024|Manchester United|Manchester City
2025|Crystal Palace|Manchester City
2026|?|?|Edición en curso
`;

const superCup = `
1972|Ajax|Rangers
1973|Ajax|Milan
1975|Dinamo de Kiev|Bayern Múnich
1976|Anderlecht|Bayern Múnich
1977|Liverpool|Hamburgo
1978|Anderlecht|Liverpool
1979|Nottingham Forest|Barcelona
1980|Valencia|Nottingham Forest
1982|Aston Villa|Barcelona
1983|Aberdeen|Hamburgo
1984|Juventus|Liverpool
1986|Steaua de Bucarest|Dinamo de Kiev
1987|Porto|Ajax
1988|KV Malinas|PSV
1989|Milan|Barcelona
1990|Milan|Sampdoria
1991|Manchester United|Estrella Roja
1992|Barcelona|Werder Bremen
1993|Parma|Milan
1994|Milan|Arsenal
1995|Ajax|Real Zaragoza
1996|Juventus|PSG
1997|Barcelona|Borussia Dortmund
1998|Chelsea|Real Madrid
1999|Lazio|Manchester United
2000|Galatasaray|Real Madrid
2001|Liverpool|Bayern Múnich
2002|Real Madrid|Feyenoord
2003|Milan|Porto
2004|Valencia|Porto
2005|Liverpool|CSKA de Moscú
2006|Sevilla|Barcelona
2007|Milan|Sevilla
2008|Zenit|Manchester United
2009|Barcelona|Shakhtar Donetsk
2010|Atlético Madrid|Inter
2011|Barcelona|Porto
2012|Atlético Madrid|Chelsea
2013|Bayern Múnich|Chelsea
2014|Real Madrid|Sevilla
2015|Barcelona|Sevilla
2016|Real Madrid|Sevilla
2017|Real Madrid|Manchester United
2018|Atlético Madrid|Real Madrid
2019|Liverpool|Chelsea
2020|Bayern Múnich|Sevilla
2021|Chelsea|Villarreal
2022|Real Madrid|Eintracht Frankfurt
2023|Manchester City|Sevilla
2024|Real Madrid|Atalanta
2025|PSG|Tottenham
`;

const intercontinental = `
1960|Real Madrid|Peñarol
1961|Peñarol|Benfica
1962|Santos|Benfica
1963|Santos|Milan
1964|Inter|Independiente
1965|Inter|Independiente
1966|Peñarol|Real Madrid
1967|Racing Club|Celtic
1968|Estudiantes|Manchester United
1969|Milan|Estudiantes
1970|Feyenoord|Estudiantes
1971|Nacional|Panathinaikos
1972|Ajax|Independiente
1973|Independiente|Juventus
1974|Atlético Madrid|Independiente
1976|Bayern Múnich|Cruzeiro
1977|Boca Juniors|Borussia Mönchengladbach
1979|Olimpia|Malmö
1980|Nacional|Nottingham Forest
1981|Flamengo|Liverpool
1982|Peñarol|Aston Villa
1983|Gremio|Hamburgo
1984|Independiente|Liverpool
1985|Juventus|Argentinos Juniors
1986|River Plate|Steaua de Bucarest
1987|Porto|Peñarol
1988|Nacional|PSV
1989|Milan|Atlético Nacional
1990|Milan|Olimpia
1991|Estrella Roja|Colo-Colo
1992|São Paulo|Barcelona
1993|São Paulo|Milan
1994|Vélez Sarsfield|Milan
1995|Ajax|Gremio
1996|Juventus|River Plate
1997|Borussia Dortmund|Cruzeiro
1998|Real Madrid|Vasco da Gama
1999|Manchester United|Palmeiras
2000|Boca Juniors|Real Madrid
2001|Bayern Múnich|Boca Juniors
2002|Real Madrid|Olimpia
2003|Boca Juniors|Milan
2004|Porto|Once Caldas
2024|Real Madrid|Pachuca|Nuevo formato FIFA
2025|?|?|Resultado por confirmar
`;

const clubWorldCup = `
2000|Corinthians|Vasco da Gama
2005|São Paulo|Liverpool
2006|Internacional|Barcelona
2007|Milan|Boca Juniors
2008|Manchester United|LDU Quito
2009|Barcelona|Estudiantes
2010|Inter|TP Mazembe
2011|Barcelona|Santos
2012|Corinthians|Chelsea
2013|Bayern Múnich|Raja Casablanca
2014|Real Madrid|San Lorenzo
2015|Barcelona|River Plate
2016|Real Madrid|Kashima Antlers
2017|Real Madrid|Gremio
2018|Real Madrid|Al Ain
2019|Liverpool|Flamengo
2020|Bayern Múnich|Tigres|Disputado en 2021
2021|Chelsea|Palmeiras|Disputado en 2022
2022|Real Madrid|Al Hilal|Disputado en 2023
2023|Manchester City|Fluminense
2025|Chelsea|PSG|Nuevo formato de 32 equipos
`;

const finalissima = `
1985|Francia|Uruguay|Copa Artemio Franchi
1993|Argentina|Dinamarca|Copa Artemio Franchi
2022|Argentina|Italia|Finalissima
`;

export const clubCompetitions: ClubCompetition[] = [
  { id: "champions", name: "Copa de Europa / UEFA Champions League", shortName: "Champions", blurb: "La máxima competición de clubes de Europa desde 1956.", editions: parse(champions) },
  { id: "premier", name: "Premier League", shortName: "Premier", blurb: "La primera división inglesa en su era Premier, desde 1992-93.", editions: parse(premier) },
  { id: "fa-cup", name: "FA Cup", shortName: "FA Cup", blurb: "La copa nacional inglesa, la competición más antigua del fútbol.", editions: parse(faCup) },
  { id: "supercopa-uefa", name: "Supercopa de la UEFA", shortName: "Supercopa UEFA", blurb: "Campeón de la Champions contra campeón de la segunda competición europea.", editions: parse(superCup) },
  { id: "intercontinental", name: "Copa Intercontinental", shortName: "Intercontinental", blurb: "Europa contra Sudamérica (1960-2004) y su nuevo formato FIFA desde 2024.", editions: parse(intercontinental) },
  { id: "mundial-clubes", name: "Mundial de Clubes de la FIFA", shortName: "Mundial de Clubes", blurb: "El torneo mundial de clubes de la FIFA desde 2000.", editions: parse(clubWorldCup) },
  { id: "finalissima", name: "Finalissima (CONMEBOL-UEFA)", shortName: "Finalissima", blurb: "Campeón de América contra campeón de Europa.", editions: parse(finalissima) },
];
