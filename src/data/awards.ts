export type AwardWinner = {
  year: number;
  player: string;
  country: string;
  detail: string;
  second?: string | undefined;
  third?: string | undefined;
  simulated?: boolean | undefined;
};

/** year | ganador | país | club/detalle | segundo? | tercero? */
function parse(raw: string): AwardWinner[] {
  return raw
    .trim()
    .split("\n")
    .map((row) => {
      const p = row.split("|").map((s) => s.trim());
      return {
        year: Number(p[0] ?? 0),
        player: p[1] ?? "",
        country: p[2] ?? "",
        detail: p[3] ?? "",
        second: p[4] || undefined,
        third: p[5] || undefined,
      };
    });
}

export const ballonDOr = parse(`
1956|Stanley Matthews|Inglaterra|Blackpool|Alfredo Di Stéfano|Raymond Kopa
1957|Alfredo Di Stéfano|Argentina/España|Real Madrid|Billy Wright|Duncan Edwards / Raymond Kopa
1958|Raymond Kopa|Francia|Real Madrid|Helmut Rahn|Just Fontaine
1959|Alfredo Di Stéfano|Argentina/España|Real Madrid|Raymond Kopa|John Charles
1960|Luis Suárez Miramontes|España|Barcelona|Ferenc Puskás|Uwe Seeler
1961|Omar Sívori|Argentina/Italia|Juventus|Luis Suárez Miramontes|Johnny Haynes
1962|Josef Masopust|Checoslovaquia|Dukla Praga|Eusébio|Karl-Heinz Schnellinger
1963|Lev Yashin|Unión Soviética|Dinamo de Moscú|Gianni Rivera|Jimmy Greaves
1964|Denis Law|Escocia|Manchester United|Luis Suárez Miramontes|Amancio
1965|Eusébio|Portugal|Benfica|Giacinto Facchetti|Luis Suárez Miramontes
1966|Bobby Charlton|Inglaterra|Manchester United|Eusébio|Franz Beckenbauer
1967|Flórián Albert|Hungría|Ferencváros|Bobby Charlton|Jimmy Johnstone
1968|George Best|Irlanda del Norte|Manchester United|Bobby Charlton|Dragan Džajić
1969|Gianni Rivera|Italia|Milan|Luigi Riva|Gerd Müller
1970|Gerd Müller|Alemania Federal|Bayern Múnich|Bobby Moore|Luigi Riva
1971|Johan Cruyff|Países Bajos|Ajax|Sandro Mazzola|George Best
1972|Franz Beckenbauer|Alemania Federal|Bayern Múnich|Gerd Müller|Günter Netzer
1973|Johan Cruyff|Países Bajos|Barcelona|Dino Zoff|Gerd Müller
1974|Johan Cruyff|Países Bajos|Barcelona|Franz Beckenbauer|Kazimierz Deyna
1975|Oleg Blokhin|Unión Soviética|Dinamo de Kiev|Franz Beckenbauer|Johan Cruyff
1976|Franz Beckenbauer|Alemania Federal|Bayern Múnich|Rob Rensenbrink|Ivo Viktor
1977|Allan Simonsen|Dinamarca|Borussia Mönchengladbach|Kevin Keegan|Michel Platini
1978|Kevin Keegan|Inglaterra|Hamburgo|Hans Krankl|Rob Rensenbrink
1979|Kevin Keegan|Inglaterra|Hamburgo|Karl-Heinz Rummenigge|Ruud Krol
1980|Karl-Heinz Rummenigge|Alemania Federal|Bayern Múnich|Bernd Schuster|Michel Platini
1981|Karl-Heinz Rummenigge|Alemania Federal|Bayern Múnich|Paul Breitner|Bernd Schuster
1982|Paolo Rossi|Italia|Juventus|Alain Giresse|Zbigniew Boniek
1983|Michel Platini|Francia|Juventus|Kenny Dalglish|Allan Simonsen
1984|Michel Platini|Francia|Juventus|Jean Tigana|Preben Elkjær
1985|Michel Platini|Francia|Juventus|Preben Elkjær|Bernd Schuster
1986|Igor Belanov|Unión Soviética|Dinamo de Kiev|Gary Lineker|Emilio Butragueño
1987|Ruud Gullit|Países Bajos|Milan|Paulo Futre|Emilio Butragueño
1988|Marco van Basten|Países Bajos|Milan|Ruud Gullit|Frank Rijkaard
1989|Marco van Basten|Países Bajos|Milan|Franco Baresi|Frank Rijkaard
1990|Lothar Matthäus|Alemania|Inter|Salvatore Schillaci|Andreas Brehme
1991|Jean-Pierre Papin|Francia|Marsella|Dejan Savićević / Darko Pančev|Lothar Matthäus
1992|Marco van Basten|Países Bajos|Milan|Hristo Stoichkov|Dennis Bergkamp
1993|Roberto Baggio|Italia|Juventus|Dennis Bergkamp|Eric Cantona
1994|Hristo Stoichkov|Bulgaria|Barcelona|Roberto Baggio|Paolo Maldini
1995|George Weah|Liberia|Milan|Jürgen Klinsmann|Jari Litmanen
1996|Matthias Sammer|Alemania|Borussia Dortmund|Ronaldo|Alan Shearer
1997|Ronaldo|Brasil|Inter|Predrag Mijatović|Zinedine Zidane
1998|Zinedine Zidane|Francia|Juventus|Davor Šuker|Ronaldo
1999|Rivaldo|Brasil|Barcelona|David Beckham|Andriy Shevchenko
2000|Luís Figo|Portugal|Real Madrid|Zinedine Zidane|Andriy Shevchenko
2001|Michael Owen|Inglaterra|Liverpool|Raúl|Oliver Kahn
2002|Ronaldo|Brasil|Real Madrid|Roberto Carlos|Oliver Kahn
2003|Pavel Nedvěd|República Checa|Juventus|Thierry Henry|Paolo Maldini
2004|Andriy Shevchenko|Ucrania|Milan|Deco|Ronaldinho
2005|Ronaldinho|Brasil|Barcelona|Frank Lampard|Steven Gerrard
2006|Fabio Cannavaro|Italia|Real Madrid|Gianluigi Buffon|Thierry Henry
2007|Kaká|Brasil|Milan|Cristiano Ronaldo|Lionel Messi
2008|Cristiano Ronaldo|Portugal|Manchester United|Lionel Messi|Fernando Torres
2009|Lionel Messi|Argentina|Barcelona|Cristiano Ronaldo|Xavi
2010|Lionel Messi|Argentina|Barcelona|Andrés Iniesta|Xavi
2011|Lionel Messi|Argentina|Barcelona|Cristiano Ronaldo|Xavi
2012|Lionel Messi|Argentina|Barcelona|Cristiano Ronaldo|Andrés Iniesta
2013|Cristiano Ronaldo|Portugal|Real Madrid|Lionel Messi|Franck Ribéry
2014|Cristiano Ronaldo|Portugal|Real Madrid|Lionel Messi|Manuel Neuer
2015|Lionel Messi|Argentina|Barcelona|Cristiano Ronaldo|Neymar
2016|Cristiano Ronaldo|Portugal|Real Madrid|Lionel Messi|Antoine Griezmann
2017|Cristiano Ronaldo|Portugal|Real Madrid|Lionel Messi|Neymar
2018|Luka Modrić|Croacia|Real Madrid|Cristiano Ronaldo|Antoine Griezmann
2019|Lionel Messi|Argentina|Barcelona|Virgil van Dijk|Cristiano Ronaldo
2021|Lionel Messi|Argentina|Barcelona/PSG|Robert Lewandowski|Jorginho
2022|Karim Benzema|Francia|Real Madrid|Sadio Mané|Kevin De Bruyne
2023|Lionel Messi|Argentina|PSG/Inter Miami|Erling Haaland|Kylian Mbappé
2024|Rodri|España|Manchester City|Vinícius Júnior|Jude Bellingham
2025|Ousmane Dembélé|Francia|PSG|Lamine Yamal|Vitinha
`);

export const ballonDOrNote = "En 2020 no se entregó el premio por la pandemia.";

/** Bota de Oro europea (máximo goleador de las ligas de Europa). */
export const goldenShoe = parse(`
1968|Eusébio|Portugal|Benfica · 42 goles
1969|Petar Zhekov|Bulgaria|CSKA Sofía · 36 goles
1970|Gerd Müller|Alemania Federal|Bayern Múnich · 38 goles
1971|Josip Skoblar|Yugoslavia|Marsella · 44 goles
1972|Gerd Müller|Alemania Federal|Bayern Múnich · 40 goles
1973|Eusébio|Portugal|Benfica · 40 goles
1974|Héctor Yazalde|Argentina|Sporting de Lisboa · 46 goles
1975|Dudu Georgescu|Rumania|Dinamo Bucarest · 33 goles
1976|Sotiris Kaiafas|Chipre|Omonia · 39 goles
1977|Dudu Georgescu|Rumania|Dinamo Bucarest · 47 goles
1978|Hans Krankl|Austria|Rapid Viena · 41 goles
1979|Kees Kist|Países Bajos|AZ · 34 goles
1980|Erwin Vandenbergh|Bélgica|Lierse · 39 goles
1981|Georgi Slavkov|Bulgaria|Trakia Plovdiv · 31 goles
1982|Wim Kieft|Países Bajos|Ajax · 32 goles
1983|Fernando Gomes|Portugal|Porto · 36 goles
1984|Ian Rush|Gales|Liverpool · 32 goles
1985|Fernando Gomes|Portugal|Porto · 39 goles
1986|Marco van Basten|Países Bajos|Ajax · 37 goles
1987|Rodion Cămătaru|Rumania|Dinamo Bucarest · 44 goles
1988|Tanju Çolak|Turquía|Galatasaray · 39 goles
1989|Dorin Mateuț|Rumania|Dinamo Bucarest · 43 goles
1990|Hugo Sánchez / Hristo Stoichkov|México / Bulgaria|Real Madrid / CSKA Sofía · 38 goles
1991|Darko Pančev|Yugoslavia|Estrella Roja · 34 goles
1997|Ronaldo|Brasil|Barcelona · 34 goles
1998|Nikos Machlas|Grecia|Vitesse · 34 goles
1999|Mário Jardel|Brasil|Porto · 36 goles
2000|Kevin Phillips|Inglaterra|Sunderland · 30 goles
2001|Henrik Larsson|Suecia|Celtic · 35 goles
2002|Mário Jardel|Brasil|Sporting de Lisboa · 42 goles
2003|Roy Makaay|Países Bajos|Deportivo La Coruña · 29 goles
2004|Thierry Henry|Francia|Arsenal · 30 goles
2005|Thierry Henry / Diego Forlán|Francia / Uruguay|Arsenal / Villarreal · 25 goles
2006|Luca Toni|Italia|Fiorentina · 31 goles
2007|Francesco Totti|Italia|Roma · 26 goles
2008|Cristiano Ronaldo|Portugal|Manchester United · 31 goles
2009|Diego Forlán|Uruguay|Atlético Madrid · 32 goles
2010|Lionel Messi|Argentina|Barcelona · 34 goles
2011|Cristiano Ronaldo|Portugal|Real Madrid · 40 goles
2012|Lionel Messi|Argentina|Barcelona · 50 goles
2013|Lionel Messi|Argentina|Barcelona · 46 goles
2014|Cristiano Ronaldo / Luis Suárez|Portugal / Uruguay|Real Madrid / Liverpool · 31 goles
2015|Cristiano Ronaldo|Portugal|Real Madrid · 48 goles
2016|Luis Suárez|Uruguay|Barcelona · 40 goles
2017|Lionel Messi|Argentina|Barcelona · 37 goles
2018|Lionel Messi|Argentina|Barcelona · 34 goles
2019|Lionel Messi|Argentina|Barcelona · 36 goles
2020|Ciro Immobile|Italia|Lazio · 36 goles
2021|Robert Lewandowski|Polonia|Bayern Múnich · 41 goles
2022|Robert Lewandowski|Polonia|Bayern Múnich · 35 goles
2023|Erling Haaland|Noruega|Manchester City · 36 goles
2024|Harry Kane|Inglaterra|Bayern Múnich · 36 goles
2025|Kylian Mbappé|Francia|Real Madrid · 31 goles
`);

export const goldenShoeNote =
  "Entre 1992 y 1996 no hubo entrega oficial. Messi tiene 6 Botas de Oro y Cristiano Ronaldo 4.";

export const awardIds = { ballon: "balon-de-oro", shoe: "bota-de-oro" } as const;
