export type ClubEdition = {
  year: number;
  label: string;
  champion: string | null;
  runnerUp: string | null;
  third: string[];
  fourth: string[];
  note?: string | undefined;
  simulated?: boolean | undefined;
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
      const list = (v: string | undefined) =>
        v && v !== "?" ? v.split(";").map((x) => x.trim()).filter(Boolean) : [];
      const note = parts[5] ?? "";
      return {
        year: Number(y.replace(/[^0-9]/g, "")),
        label: y,
        champion: !champ || champ === "?" ? null : champ,
        runnerUp: !runner || runner === "?" ? null : runner,
        third: list(parts[3]),
        fourth: list(parts[4]),
        note: note || undefined,
      };
    });
}

const champions = `
1956|Real Madrid|Stade de Reims|Milan;Hibernian|
1957|Real Madrid|Fiorentina|Manchester United;Estrella Roja|
1958|Real Madrid|Milan|Manchester United;Vasas|
1959|Real Madrid|Stade de Reims|Young Boys;Atlético Madrid|
1960|Real Madrid|Eintracht Frankfurt|Barcelona;Rangers|
1961|Benfica|Barcelona|Hamburgo;Rapid Viena|
1962|Benfica|Real Madrid|Tottenham;Standard Lieja|
1963|Milan|Benfica|Dundee;Feyenoord|
1964|Inter|Real Madrid|Borussia Dortmund;Zúrich|
1965|Inter|Benfica|Liverpool;Győri ETO|
1966|Real Madrid|Partizan|Manchester United;Inter|
1967|Celtic|Inter|Dukla Praga;CSKA Sofía|
1968|Manchester United|Benfica|Real Madrid;Juventus|
1969|Milan|Ajax|Manchester United;Spartak Trnava|
1970|Feyenoord|Celtic|Legia Varsovia;Leeds United|
1971|Ajax|Panathinaikos|Atlético Madrid;Estrella Roja|
1972|Ajax|Inter|Benfica;Celtic|
1973|Ajax|Juventus|Real Madrid;Derby County|
1974|Bayern Múnich|Atlético Madrid|Celtic;Újpest|
1975|Bayern Múnich|Leeds United|Barcelona;Saint-Étienne|
1976|Bayern Múnich|Saint-Étienne|Real Madrid;PSV|
1977|Liverpool|Borussia Mönchengladbach|Zúrich;Dinamo de Kiev|
1978|Liverpool|Club Brujas|Juventus;Borussia Mönchengladbach|
1979|Nottingham Forest|Malmö|Austria Viena;Colonia|
1980|Nottingham Forest|Hamburgo|Real Madrid;Ajax|
1981|Liverpool|Real Madrid|Inter;Bayern Múnich|
1982|Aston Villa|Bayern Múnich|CSKA Sofía;Anderlecht|
1983|Hamburgo|Juventus|Real Sociedad;Widzew Łódź|
1984|Liverpool|Roma|Dundee United;Dinamo Bucarest|
1985|Juventus|Liverpool|Burdeos;Panathinaikos|
1986|Steaua de Bucarest|Barcelona|Anderlecht;IFK Göteborg|
1987|Porto|Bayern Múnich|Real Madrid;Dinamo de Kiev|
1988|PSV|Benfica|Real Madrid;Steaua de Bucarest|
1989|Milan|Steaua de Bucarest|Real Madrid;Galatasaray|
1990|Milan|Benfica|Bayern Múnich;Marsella|
1991|Estrella Roja|Marsella|Bayern Múnich;Spartak de Moscú|
1992|Barcelona|Sampdoria||
1993|Marsella|Milan||
1994|Milan|Barcelona|Mónaco;Porto|
1995|Ajax|Milan|Bayern Múnich;PSG|
1996|Juventus|Ajax|Nantes;Panathinaikos|
1997|Borussia Dortmund|Juventus|Manchester United;Ajax|
1998|Real Madrid|Juventus|Borussia Dortmund;Mónaco|
1999|Manchester United|Bayern Múnich|Juventus;Dinamo de Kiev|
2000|Real Madrid|Valencia|Bayern Múnich;Barcelona|
2001|Bayern Múnich|Valencia|Real Madrid;Leeds United|
2002|Real Madrid|Bayer Leverkusen|Barcelona;Manchester United|
2003|Milan|Juventus|Real Madrid;Inter|
2004|Porto|Mónaco|Deportivo La Coruña;Chelsea|
2005|Liverpool|Milan|Chelsea;PSV|
2006|Barcelona|Arsenal|Milan;Villarreal|
2007|Milan|Liverpool|Chelsea;Manchester United|
2008|Manchester United|Chelsea|Barcelona;Liverpool|
2009|Barcelona|Manchester United|Chelsea;Arsenal|
2010|Inter|Bayern Múnich|Barcelona;Lyon|
2011|Barcelona|Manchester United|Real Madrid;Schalke 04|
2012|Chelsea|Bayern Múnich|Real Madrid;Barcelona|
2013|Bayern Múnich|Borussia Dortmund|Real Madrid;Barcelona|
2014|Real Madrid|Atlético Madrid|Bayern Múnich;Chelsea|
2015|Barcelona|Juventus|Bayern Múnich;Real Madrid|
2016|Real Madrid|Atlético Madrid|Bayern Múnich;Manchester City|
2017|Real Madrid|Juventus|Mónaco;Atlético Madrid|
2018|Real Madrid|Liverpool|Bayern Múnich;Roma|
2019|Liverpool|Tottenham|Barcelona;Ajax|
2020|Bayern Múnich|PSG|Lyon;RB Leipzig|
2021|Chelsea|Manchester City|Real Madrid;PSG|
2022|Real Madrid|Liverpool|Manchester City;Villarreal|
2023|Manchester City|Inter|Real Madrid;Milan|
2024|Real Madrid|Borussia Dortmund|Bayern Múnich;PSG|
2025|PSG|Inter|Barcelona;Arsenal|
2026|?|?|||Resultado por confirmar
`;

const premier = `
1993|Manchester United|Aston Villa|Norwich City|Blackburn Rovers
1994|Manchester United|Blackburn Rovers|Newcastle United|Arsenal
1995|Blackburn Rovers|Manchester United|Nottingham Forest|Liverpool
1996|Manchester United|Newcastle United|Liverpool|Aston Villa
1997|Manchester United|Newcastle United|Arsenal|Liverpool
1998|Arsenal|Manchester United|Liverpool|Chelsea
1999|Manchester United|Arsenal|Chelsea|Leeds United
2000|Manchester United|Arsenal|Leeds United|Liverpool
2001|Manchester United|Arsenal|Liverpool|Leeds United
2002|Arsenal|Liverpool|Manchester United|Newcastle United
2003|Manchester United|Arsenal|Newcastle United|Chelsea
2004|Arsenal|Chelsea|Manchester United|Liverpool
2005|Chelsea|Arsenal|Manchester United|Everton
2006|Chelsea|Manchester United|Liverpool|Arsenal
2007|Manchester United|Chelsea|Liverpool|Arsenal
2008|Manchester United|Chelsea|Arsenal|Liverpool
2009|Manchester United|Liverpool|Chelsea|Arsenal
2010|Chelsea|Manchester United|Arsenal|Tottenham
2011|Manchester United|Chelsea|Manchester City|Arsenal
2012|Manchester City|Manchester United|Arsenal|Tottenham
2013|Manchester United|Manchester City|Chelsea|Arsenal
2014|Manchester City|Liverpool|Chelsea|Arsenal
2015|Chelsea|Manchester City|Arsenal|Manchester United
2016|Leicester City|Arsenal|Tottenham|Manchester City
2017|Chelsea|Tottenham|Manchester City|Liverpool
2018|Manchester City|Manchester United|Tottenham|Liverpool
2019|Manchester City|Liverpool|Chelsea|Tottenham
2020|Liverpool|Manchester City|Manchester United|Chelsea
2021|Manchester City|Manchester United|Liverpool|Chelsea
2022|Manchester City|Liverpool|Chelsea|Tottenham
2023|Manchester City|Arsenal|Manchester United|Newcastle United
2024|Manchester City|Arsenal|Liverpool|Aston Villa
2025|Liverpool|Arsenal|Manchester City|Chelsea
2026|?|?|||Temporada en curso
`;

const faCup = `
1872|Wanderers|Royal Engineers
1873|Wanderers|Oxford University
1874|Oxford University|Royal Engineers
1875|Royal Engineers|Old Etonians
1876|Wanderers|Old Etonians
1877|Wanderers|Oxford University
1878|Wanderers|Royal Engineers
1879|Old Etonians|Clapham Rovers
1880|Clapham Rovers|Oxford University
1881|Old Carthusians|Old Etonians
1882|Old Etonians|Blackburn Rovers
1883|Blackburn Olympic|Old Etonians
1884|Blackburn Rovers|Queen's Park
1885|Blackburn Rovers|Queen's Park
1886|Blackburn Rovers|West Bromwich Albion
1887|Aston Villa|West Bromwich Albion
1888|West Bromwich Albion|Preston North End
1889|Preston North End|Wolverhampton Wanderers
1890|Blackburn Rovers|The Wednesday
1891|Blackburn Rovers|Notts County
1892|West Bromwich Albion|Aston Villa
1893|Wolverhampton Wanderers|Everton
1894|Notts County|Bolton Wanderers
1895|Aston Villa|West Bromwich Albion
1896|The Wednesday|Wolverhampton Wanderers
1897|Aston Villa|Everton
1898|Nottingham Forest|Derby County
1899|Sheffield United|Derby County
1900|Bury|Southampton
1901|Tottenham|Sheffield United
1902|Sheffield United|Southampton
1903|Bury|Derby County
1904|Manchester City|Bolton Wanderers
1905|Aston Villa|Newcastle United
1906|Everton|Newcastle United
1907|The Wednesday|Everton
1908|Wolverhampton Wanderers|Newcastle United
1909|Manchester United|Bristol City
1910|Newcastle United|Barnsley
1911|Bradford City|Newcastle United
1912|Barnsley|West Bromwich Albion
1913|Aston Villa|Sunderland
1914|Burnley|Liverpool
1915|Sheffield United|Chelsea
1920|Aston Villa|Huddersfield Town
1921|Tottenham|Wolverhampton Wanderers
1922|Huddersfield Town|Preston North End
1923|Bolton Wanderers|West Ham United
1924|Newcastle United|Aston Villa
1925|Sheffield United|Cardiff City
1926|Bolton Wanderers|Manchester City
1927|Cardiff City|Arsenal
1928|Blackburn Rovers|Huddersfield Town
1929|Bolton Wanderers|Portsmouth
1930|Arsenal|Huddersfield Town
1931|West Bromwich Albion|Birmingham
1932|Newcastle United|Arsenal
1933|Everton|Manchester City
1934|Manchester City|Portsmouth
1935|Sheffield Wednesday|West Bromwich Albion
1936|Arsenal|Sheffield United
1937|Sunderland|Preston North End
1938|Preston North End|Huddersfield Town
1939|Portsmouth|Wolverhampton Wanderers
1946|Derby County|Charlton Athletic
1947|Charlton Athletic|Burnley
1948|Manchester United|Blackpool
1949|Wolverhampton Wanderers|Leicester City
1950|Arsenal|Liverpool
1951|Newcastle United|Blackpool
1952|Newcastle United|Arsenal
1953|Blackpool|Bolton Wanderers
1954|West Bromwich Albion|Preston North End
1955|Newcastle United|Manchester City
1956|Manchester City|Birmingham City
1957|Aston Villa|Manchester United
1958|Bolton Wanderers|Manchester United
1959|Nottingham Forest|Luton Town
1960|Wolverhampton Wanderers|Blackburn Rovers
1961|Tottenham|Leicester City
1962|Tottenham|Burnley
1963|Manchester United|Leicester City
1964|West Ham United|Preston North End
1965|Liverpool|Leeds United
1966|Everton|Sheffield Wednesday
1967|Tottenham|Chelsea
1968|West Bromwich Albion|Everton
1969|Manchester City|Leicester City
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
2026|?|?|||Edición en curso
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
2024|Real Madrid|Pachuca|||Nuevo formato FIFA
2025|PSG|Flamengo|||Ganado por penales
`;

const clubWorldCup = `
2000|Corinthians|Vasco da Gama|Necaxa|Real Madrid
2005|São Paulo|Liverpool|Deportivo Saprissa|Al-Ittihad
2006|Internacional|Barcelona|Al Ahly|América
2007|Milan|Boca Juniors|Urawa Red Diamonds|Étoile du Sahel
2008|Manchester United|LDU Quito|Gamba Osaka|Pachuca
2009|Barcelona|Estudiantes|Pohang Steelers|Atlante
2010|Inter|TP Mazembe|Internacional|Seongnam
2011|Barcelona|Santos|Al Sadd|Kashiwa Reysol
2012|Corinthians|Chelsea|Monterrey|Al Ahly
2013|Bayern Múnich|Raja Casablanca|Atlético Mineiro|Guangzhou Evergrande
2014|Real Madrid|San Lorenzo|Auckland City|Cruz Azul
2015|Barcelona|River Plate|Sanfrecce Hiroshima|Guangzhou Evergrande
2016|Real Madrid|Kashima Antlers|Atlético Nacional|América
2017|Real Madrid|Gremio|Pachuca|Al Jazira
2018|Real Madrid|Al Ain|River Plate|Kashima Antlers
2019|Liverpool|Flamengo|Monterrey|Al Hilal
2020|Bayern Múnich|Tigres|Al Ahly|Palmeiras|Disputado en 2021
2021|Chelsea|Palmeiras|Al Ahly|Al Hilal|Disputado en 2022
2022|Real Madrid|Al Hilal|Flamengo|Al Ahly|Disputado en 2023
2023|Manchester City|Fluminense|Al Ahly|Urawa Red Diamonds
2025|Chelsea|PSG|Real Madrid;Fluminense||Nuevo formato de 32 equipos
`;

export const clubCompetitions: ClubCompetition[] = [
  { id: "champions", name: "Copa de Europa / UEFA Champions League", shortName: "Champions", blurb: "La máxima competición de clubes de Europa desde 1956.", editions: parse(champions) },
  { id: "premier", name: "Premier League", shortName: "Premier", blurb: "La primera división inglesa en su era Premier, desde 1992-93. Se muestran los cuatro primeros de la tabla.", editions: parse(premier) },
  { id: "fa-cup", name: "FA Cup", shortName: "FA Cup", blurb: "La copa nacional inglesa, la competición más antigua del fútbol (desde 1871-72). Sin disputa entre 1916-1919 y 1940-1945.", editions: parse(faCup) },
  { id: "supercopa-uefa", name: "Supercopa de la UEFA", shortName: "Supercopa UEFA", blurb: "Campeón de la Champions contra campeón de la segunda competición europea (partido único, solo dos equipos).", editions: parse(superCup) },
  { id: "intercontinental", name: "Copa Intercontinental", shortName: "Intercontinental", blurb: "Europa contra Sudamérica (1960-2004) y su nuevo formato FIFA desde 2024.", editions: parse(intercontinental) },
  { id: "mundial-clubes", name: "Mundial de Clubes de la FIFA", shortName: "Mundial de Clubes", blurb: "El torneo mundial de clubes de la FIFA desde 2000.", editions: parse(clubWorldCup) },
];
