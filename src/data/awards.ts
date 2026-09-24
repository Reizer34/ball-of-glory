export type AwardWinner = {
  year: number;
  player: string;
  country: string;
  detail: string;
};

function parse(raw: string): AwardWinner[] {
  return raw
    .trim()
    .split("\n")
    .map((row) => {
      const parts = row.split("|").map((s) => s.trim());
      return {
        year: Number(parts[0] ?? 0),
        player: parts[1] ?? "",
        country: parts[2] ?? "",
        detail: parts[3] ?? "",
      };
    });
}

export const ballonDOr = parse(`
1956|Stanley Matthews|Inglaterra|Blackpool
1957|Alfredo Di Stéfano|Argentina/España|Real Madrid
1958|Raymond Kopa|Francia|Real Madrid
1959|Alfredo Di Stéfano|Argentina/España|Real Madrid
1960|Luis Suárez Miramontes|España|Barcelona
1961|Omar Sívori|Argentina/Italia|Juventus
1962|Josef Masopust|Checoslovaquia|Dukla Praga
1963|Lev Yashin|Unión Soviética|Dinamo de Moscú
1964|Denis Law|Escocia|Manchester United
1965|Eusébio|Portugal|Benfica
1966|Bobby Charlton|Inglaterra|Manchester United
1967|Flórián Albert|Hungría|Ferencváros
1968|George Best|Irlanda del Norte|Manchester United
1969|Gianni Rivera|Italia|Milan
1970|Gerd Müller|Alemania Federal|Bayern Múnich
1971|Johan Cruyff|Países Bajos|Ajax
1972|Franz Beckenbauer|Alemania Federal|Bayern Múnich
1973|Johan Cruyff|Países Bajos|Barcelona
1974|Johan Cruyff|Países Bajos|Barcelona
1975|Oleg Blokhin|Unión Soviética|Dinamo de Kiev
1976|Franz Beckenbauer|Alemania Federal|Bayern Múnich
1977|Allan Simonsen|Dinamarca|Borussia Mönchengladbach
1978|Kevin Keegan|Inglaterra|Hamburgo
1979|Kevin Keegan|Inglaterra|Hamburgo
1980|Karl-Heinz Rummenigge|Alemania Federal|Bayern Múnich
1981|Karl-Heinz Rummenigge|Alemania Federal|Bayern Múnich
1982|Paolo Rossi|Italia|Juventus
1983|Michel Platini|Francia|Juventus
1984|Michel Platini|Francia|Juventus
1985|Michel Platini|Francia|Juventus
1986|Igor Belanov|Unión Soviética|Dinamo de Kiev
1987|Ruud Gullit|Países Bajos|Milan
1988|Marco van Basten|Países Bajos|Milan
1989|Marco van Basten|Países Bajos|Milan
1990|Lothar Matthäus|Alemania|Inter
1991|Jean-Pierre Papin|Francia|Marsella
1992|Marco van Basten|Países Bajos|Milan
1993|Roberto Baggio|Italia|Juventus
1994|Hristo Stoichkov|Bulgaria|Barcelona
1995|George Weah|Liberia|Milan
1996|Matthias Sammer|Alemania|Borussia Dortmund
1997|Ronaldo|Brasil|Inter
1998|Zinedine Zidane|Francia|Juventus
1999|Rivaldo|Brasil|Barcelona
2000|Luís Figo|Portugal|Real Madrid
2001|Michael Owen|Inglaterra|Liverpool
2002|Ronaldo|Brasil|Real Madrid
2003|Pavel Nedvěd|República Checa|Juventus
2004|Andriy Shevchenko|Ucrania|Milan
2005|Ronaldinho|Brasil|Barcelona
2006|Fabio Cannavaro|Italia|Real Madrid
2007|Kaká|Brasil|Milan
2008|Cristiano Ronaldo|Portugal|Manchester United
2009|Lionel Messi|Argentina|Barcelona
2010|Lionel Messi|Argentina|Barcelona
2011|Lionel Messi|Argentina|Barcelona
2012|Lionel Messi|Argentina|Barcelona
2013|Cristiano Ronaldo|Portugal|Real Madrid
2014|Cristiano Ronaldo|Portugal|Real Madrid
2015|Lionel Messi|Argentina|Barcelona
2016|Cristiano Ronaldo|Portugal|Real Madrid
2017|Cristiano Ronaldo|Portugal|Real Madrid
2018|Luka Modrić|Croacia|Real Madrid
2019|Lionel Messi|Argentina|Barcelona
2021|Lionel Messi|Argentina|Barcelona/PSG
2022|Karim Benzema|Francia|Real Madrid
2023|Lionel Messi|Argentina|PSG/Inter Miami
2024|Rodri|España|Manchester City
2025|Ousmane Dembélé|Francia|PSG
`);

export const ballonDOrNote = "En 2020 no se entregó el premio por la pandemia.";

export const worldCupGoldenBoot = parse(`
1930|Guillermo Stábile|Argentina|8 goles
1934|Oldřich Nejedlý|Checoslovaquia|5 goles
1938|Leônidas|Brasil|7 goles
1950|Ademir|Brasil|8 goles
1954|Sándor Kocsis|Hungría|11 goles
1958|Just Fontaine|Francia|13 goles
1962|Varios jugadores|—|4 goles
1966|Eusébio|Portugal|9 goles
1970|Gerd Müller|Alemania Federal|10 goles
1974|Grzegorz Lato|Polonia|7 goles
1978|Mario Kempes|Argentina|6 goles
1982|Paolo Rossi|Italia|6 goles
1986|Gary Lineker|Inglaterra|6 goles
1990|Salvatore Schillaci|Italia|6 goles
1994|Oleg Salenko y Hristo Stoichkov|Rusia / Bulgaria|6 goles
1998|Davor Šuker|Croacia|6 goles
2002|Ronaldo|Brasil|8 goles
2006|Miroslav Klose|Alemania|5 goles
2010|Thomas Müller|Alemania|5 goles
2014|James Rodríguez|Colombia|6 goles
2018|Harry Kane|Inglaterra|6 goles
2022|Kylian Mbappé|Francia|8 goles
`);
