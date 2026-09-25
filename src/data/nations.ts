import { parseEditions, type Tournament } from "./parse";

const worldCup = `
1930|Uruguay|13|Uruguay|Argentina|Estados Unidos|Yugoslavia
1934|Italia|16|Italia|Checoslovaquia|Alemania|Austria
1938|Francia|15|Italia|Hungría|Brasil|Suecia
1950|Brasil|13|Uruguay|Brasil|Suecia|España
1954|Suiza|16|Alemania Federal|Hungría|Austria|Uruguay
1958|Suecia|16|Brasil|Suecia|Francia|Alemania Federal
1962|Chile|16|Brasil|Checoslovaquia|Chile|Yugoslavia
1966|Inglaterra|16|Inglaterra|Alemania Federal|Portugal|Unión Soviética
1970|México|16|Brasil|Italia|Alemania Federal|Uruguay
1974|Alemania Federal|16|Alemania Federal|Países Bajos|Polonia|Brasil
1978|Argentina|16|Argentina|Países Bajos|Brasil|Italia
1982|España|24|Italia|Alemania Federal|Polonia|Francia
1986|México|24|Argentina|Alemania Federal|Francia|Bélgica
1990|Italia|24|Alemania Federal|Argentina|Italia|Inglaterra
1994|Estados Unidos|24|Brasil|Italia|Suecia|Bulgaria
1998|Francia|32|Francia|Brasil|Croacia|Países Bajos
2002|Corea del Sur,Japón|32|Brasil|Alemania|Turquía|Corea del Sur
2006|Alemania|32|Italia|Francia|Alemania|Portugal
2010|Sudáfrica|32|España|Países Bajos|Alemania|Uruguay
2014|Brasil|32|Alemania|Argentina|Países Bajos|Brasil
2018|Rusia|32|Francia|Croacia|Bélgica|Inglaterra
2022|Catar|32|Argentina|Francia|Croacia|Marruecos
2026|Estados Unidos,Canadá,México|48|España|Argentina|Inglaterra|Francia
`;

const copaAmerica = `
1916|Argentina|4|Uruguay|Argentina|Brasil|Chile
1917|Uruguay|4|Uruguay|Argentina|Brasil|Chile
1919|Brasil|4|Brasil|Uruguay|Argentina|Chile
1920|Chile|4|Uruguay|Argentina|Brasil|Chile
1921|Argentina|4|Argentina|Brasil|Uruguay|Paraguay
1922|Brasil|5|Brasil|Paraguay|Uruguay|Argentina
1923|Uruguay|4|Uruguay|Argentina|Paraguay|Brasil
1924|Uruguay|4|Uruguay|Argentina|Paraguay|Chile
1925|Argentina|3|Argentina|Brasil|Paraguay|
1926|Chile|5|Uruguay|Argentina|Chile|Paraguay
1927|Perú|4|Argentina|Uruguay|Perú|Bolivia
1929|Argentina|4|Argentina|Paraguay|Uruguay|Perú
1935|Perú|4|Uruguay|Argentina|Perú|Chile
1937|Argentina|6|Argentina|Brasil|Uruguay|Paraguay
1939|Perú|5|Perú|Uruguay|Paraguay|Chile
1941|Chile|5|Argentina|Uruguay|Chile|Perú
1942|Uruguay|7|Uruguay|Argentina|Brasil|Paraguay
1945|Chile|7|Argentina|Brasil|Chile|Uruguay
1946|Argentina|6|Argentina|Brasil|Paraguay|Uruguay
1947|Ecuador|8|Argentina|Paraguay|Uruguay|Chile
1949|Brasil|8|Brasil|Paraguay|Perú|Bolivia
1953|Perú|7|Paraguay|Brasil|Uruguay|Chile
1955|Chile|6|Argentina|Chile|Perú|Uruguay
1956|Uruguay|6|Uruguay|Chile|Argentina|Brasil
1957|Perú|7|Argentina|Brasil|Uruguay|Perú
1959|Argentina|7|Argentina|Brasil|Paraguay|Perú
1959 (Ecuador)|Ecuador|5|Uruguay|Argentina|Brasil|Ecuador
1963|Bolivia|7|Bolivia|Paraguay|Argentina|Brasil
1967|Uruguay|6|Uruguay|Argentina|Chile|Paraguay
1975|Varias sedes|10|Perú|Colombia|Brasil|
1979|Varias sedes|10|Paraguay|Chile|Brasil|
1983|Varias sedes|10|Uruguay|Brasil|Paraguay|
1987|Argentina|10|Uruguay|Chile|Colombia|Argentina
1989|Brasil|10|Brasil|Uruguay|Argentina|Paraguay
1991|Chile|10|Argentina|Brasil|Chile|Colombia
1993|Ecuador|12|Argentina|México|Colombia|Ecuador
1995|Uruguay|12|Uruguay|Brasil|Colombia|Estados Unidos
1997|Bolivia|12|Brasil|Bolivia|México|Perú
1999|Paraguay|12|Brasil|Uruguay|México|Chile
2001|Colombia|12|Colombia|México|Honduras|Uruguay
2004|Perú|12|Brasil|Argentina|Uruguay|Colombia
2007|Venezuela|12|Brasil|Argentina|México|Uruguay
2011|Argentina|12|Uruguay|Paraguay|Perú|Venezuela
2015|Chile|12|Chile|Argentina|Perú|Paraguay
2016|Estados Unidos|16|Chile|Argentina|Colombia|Estados Unidos|Copa América Centenario
2019|Brasil|12|Brasil|Perú|Argentina|Chile
2021|Brasil|10|Argentina|Brasil|Colombia|Perú
2024|Estados Unidos|16|Argentina|Colombia|Uruguay|Canadá
`;

const euro = `
1960|Francia|4|Unión Soviética|Yugoslavia|Checoslovaquia|Francia
1964|España|4|España|Unión Soviética|Hungría|Dinamarca
1968|Italia|4|Italia|Yugoslavia|Inglaterra|Unión Soviética
1972|Bélgica|4|Alemania Federal|Unión Soviética|Bélgica|Hungría
1976|Yugoslavia|4|Checoslovaquia|Alemania Federal|Países Bajos|Yugoslavia
1980|Italia|8|Alemania Federal|Bélgica|Checoslovaquia|Italia
1984|Francia|8|Francia|España|Dinamarca;Portugal||Sin partido por el tercer puesto
1988|Alemania Federal|8|Países Bajos|Unión Soviética|Alemania Federal;Italia||Sin partido por el tercer puesto
1992|Suecia|8|Dinamarca|Alemania|Países Bajos;Suecia||Sin partido por el tercer puesto
1996|Inglaterra|16|Alemania|República Checa|Francia;Inglaterra||Sin partido por el tercer puesto
2000|Bélgica,Países Bajos|16|Francia|Italia|Países Bajos;Portugal||Sin partido por el tercer puesto
2004|Portugal|16|Grecia|Portugal|República Checa;Países Bajos||Sin partido por el tercer puesto
2008|Austria,Suiza|16|España|Alemania|Rusia;Turquía||Sin partido por el tercer puesto
2012|Polonia,Ucrania|16|España|Italia|Alemania;Portugal||Sin partido por el tercer puesto
2016|Francia|24|Portugal|Francia|Gales;Alemania||Sin partido por el tercer puesto
2020|Varias sedes|24|Italia|Inglaterra|España;Dinamarca||Disputada en 2021
2024|Alemania|24|España|Inglaterra|Francia;Países Bajos||Sin partido por el tercer puesto
`;

const asianCup = `
1956|Hong Kong|4|Corea del Sur|Israel|Hong Kong|Vietnam del Sur
1960|Corea del Sur|4|Corea del Sur|Israel|Taipéi Chino|Vietnam del Sur
1964|Israel|4|Israel|India|Corea del Sur|Hong Kong
1968|Irán|5|Irán|Birmania|Israel|Taipéi Chino
1972|Tailandia|6|Irán|Corea del Sur|Tailandia|Camboya
1976|Irán|6|Irán|Kuwait|China|Irak
1980|Kuwait|10|Kuwait|Corea del Sur|Irán|Corea del Norte
1984|Singapur|10|Arabia Saudita|China|Kuwait|Irán
1988|Catar|10|Arabia Saudita|Corea del Sur|Irán|China
1992|Japón|8|Japón|Arabia Saudita|China|Emiratos Árabes Unidos
1996|Emiratos Árabes Unidos|12|Arabia Saudita|Emiratos Árabes Unidos|Irán|Kuwait
2000|Líbano|12|Japón|Arabia Saudita|Corea del Sur|China
2004|China|16|Japón|China|Irán|Baréin
2007|Indonesia,Malasia,Tailandia,Vietnam|16|Irak|Arabia Saudita|Corea del Sur|Japón
2011|Catar|16|Japón|Australia|Corea del Sur|Uzbekistán
2015|Australia|16|Australia|Corea del Sur|Emiratos Árabes Unidos|Irak
2019|Emiratos Árabes Unidos|24|Catar|Japón|Irán;Emiratos Árabes Unidos||Sin partido por el tercer puesto
2023|Catar|24|Catar|Jordania|Corea del Sur;Irán||Disputada en enero de 2024
`;

const afcon = `
1957|Sudán|3|Egipto|Etiopía|Sudán|
1959|Egipto|3|Egipto|Sudán|Etiopía|
1962|Etiopía|4|Etiopía|Egipto|Túnez|Uganda
1963|Ghana|6|Ghana|Sudán|Egipto|Etiopía
1965|Túnez|6|Ghana|Túnez|Costa de Marfil|Senegal
1968|Etiopía|8|RD Congo|Ghana|Costa de Marfil|Etiopía
1970|Sudán|8|Sudán|Ghana|Egipto|Costa de Marfil
1972|Camerún|8|Congo|Malí|Camerún|RD Congo
1974|Egipto|8|RD Congo|Zambia|Egipto|Congo
1976|Etiopía|8|Marruecos|Guinea|Nigeria|Egipto
1978|Ghana|8|Ghana|Uganda|Nigeria|Túnez
1980|Nigeria|8|Nigeria|Argelia|Marruecos|Egipto
1982|Libia|8|Ghana|Libia|Zambia|Argelia
1984|Costa de Marfil|8|Camerún|Nigeria|Argelia|Egipto
1986|Egipto|8|Egipto|Camerún|Costa de Marfil|Marruecos
1988|Marruecos|8|Camerún|Nigeria|Argelia|Marruecos
1990|Argelia|8|Argelia|Nigeria|Zambia|Senegal
1992|Senegal|12|Costa de Marfil|Ghana|Nigeria|Camerún
1994|Túnez|12|Nigeria|Zambia|Costa de Marfil|Malí
1996|Sudáfrica|15|Sudáfrica|Túnez|Zambia|Ghana
1998|Burkina Faso|16|Egipto|Sudáfrica|RD Congo|Burkina Faso
2000|Ghana,Nigeria|16|Camerún|Nigeria|Sudáfrica|Túnez
2002|Malí|16|Camerún|Senegal|Nigeria|Malí
2004|Túnez|16|Túnez|Marruecos|Nigeria|Malí
2006|Egipto|16|Egipto|Costa de Marfil|Nigeria|Senegal
2008|Ghana|16|Egipto|Camerún|Ghana|Costa de Marfil
2010|Angola|16|Egipto|Ghana|Nigeria|Argelia
2012|Gabón,Guinea Ecuatorial|16|Zambia|Costa de Marfil|Malí|Ghana
2013|Sudáfrica|16|Nigeria|Burkina Faso|Malí|Ghana
2015|Guinea Ecuatorial|16|Costa de Marfil|Ghana|RD Congo|Guinea Ecuatorial
2017|Gabón|16|Camerún|Egipto|Burkina Faso|Ghana
2019|Egipto|24|Argelia|Senegal|Nigeria|Túnez
2021|Camerún|24|Senegal|Egipto|Camerún|Burkina Faso|Disputada en 2022
2023|Costa de Marfil|24|Costa de Marfil|Nigeria|Sudáfrica|RD Congo|Disputada en 2024
2025|Marruecos|24|Marruecos|Senegal|Nigeria|Egipto
`;

const ofc = `
1973|Nueva Zelanda|8|Nueva Zelanda|Tahití|Nueva Caledonia|Nueva Hébridas
1980|Nueva Caledonia|8|Australia|Tahití|Fiyi|Nueva Caledonia
1996|Ida y vuelta|6|Australia|Tahití|Nueva Zelanda|
1998|Australia|8|Nueva Zelanda|Australia|Fiyi|Islas Salomón
2000|Tahití|8|Australia|Nueva Zelanda|Islas Salomón|Vanuatu
2002|Nueva Zelanda|8|Nueva Zelanda|Australia|Vanuatu|Tahití
2004|Varias sedes|6|Australia|Islas Salomón|Nueva Zelanda|Tahití
2008|Varias sedes|4|Nueva Zelanda|Nueva Caledonia|Fiyi|Vanuatu
2012|Islas Salomón|8|Tahití|Nueva Caledonia|Nueva Zelanda|Islas Salomón
2016|Papúa Nueva Guinea|8|Nueva Zelanda|Papúa Nueva Guinea|Islas Salomón|Nueva Caledonia
2024|Varias sedes|8|Nueva Zelanda|Vanuatu|Fiyi|Tahití
`;

const concacaf = `
1963|El Salvador|9|Costa Rica|El Salvador|Nicaragua|Países Bajos Antillas
1965|Guatemala|9|México|Guatemala|Costa Rica|Antillas Neerlandesas
1967|Honduras|6|Guatemala|México|Honduras|Trinidad y Tobago
1969|Costa Rica|6|Costa Rica|Guatemala|Haití|Honduras
1971|Trinidad y Tobago|6|México|Haití|Costa Rica|Cuba
1973|Haití|6|Haití|Trinidad y Tobago|México|Honduras
1977|México|6|México|Haití|El Salvador|Canadá
1981|Honduras|6|Honduras|El Salvador|México|Canadá
1985|Varias sedes|4|Canadá|Honduras|Costa Rica|
1989|Varias sedes|5|Costa Rica|Estados Unidos|Trinidad y Tobago|Guatemala
1991|Estados Unidos|8|Estados Unidos|Honduras|México|Costa Rica|Primera Copa Oro
1993|Estados Unidos,México|8|México|Estados Unidos|Costa Rica|Jamaica
1996|Estados Unidos|9|México|Brasil|Estados Unidos|Guatemala
1998|Estados Unidos|10|México|Estados Unidos|Brasil|Jamaica
2000|Estados Unidos|12|Canadá|Colombia|Trinidad y Tobago|Perú
2002|Estados Unidos|12|Estados Unidos|Costa Rica|Canadá|Corea del Sur
2003|Estados Unidos,México|12|México|Brasil|Estados Unidos|Costa Rica
2005|Estados Unidos|12|Estados Unidos|Panamá|Colombia;Honduras||Sin partido por el tercer puesto
2007|Estados Unidos|12|Estados Unidos|México|Canadá;Guadalupe||Sin partido por el tercer puesto
2009|Estados Unidos|12|México|Estados Unidos|Costa Rica;Honduras||Sin partido por el tercer puesto
2011|Estados Unidos|12|México|Estados Unidos|Panamá;Honduras||Sin partido por el tercer puesto
2013|Estados Unidos|12|Estados Unidos|Panamá|Honduras;México||Sin partido por el tercer puesto
2015|Estados Unidos,Canadá|12|México|Jamaica|Panamá|Estados Unidos
2017|Estados Unidos|12|Estados Unidos|Jamaica|Costa Rica;México||Sin partido por el tercer puesto
2019|Estados Unidos,Costa Rica,Jamaica|16|México|Estados Unidos|Haití;Jamaica||Sin partido por el tercer puesto
2021|Estados Unidos|16|Estados Unidos|México|Catar;Canadá||Sin partido por el tercer puesto
2023|Estados Unidos,Canadá|16|México|Panamá|Estados Unidos;Jamaica||Sin partido por el tercer puesto
2025|Estados Unidos,Canadá|16|México|Estados Unidos|Honduras;Guatemala||Sin partido por el tercer puesto
`;

const confederations = `
1992|Arabia Saudita|4|Argentina|Arabia Saudita|Estados Unidos|Costa de Marfil|Copa Rey Fahd
1995|Arabia Saudita|6|Dinamarca|Argentina|México|Japón|Copa Rey Fahd
1997|Arabia Saudita|8|Brasil|Australia|República Checa|Uruguay
1999|México|8|México|Brasil|Estados Unidos|Arabia Saudita
2001|Corea del Sur,Japón|8|Francia|Japón|Australia|Brasil
2003|Francia|8|Francia|Camerún|Turquía|Colombia
2005|Alemania|8|Brasil|Argentina|Alemania|México
2009|Sudáfrica|8|Brasil|Estados Unidos|España|Sudáfrica
2013|Brasil|8|Brasil|España|Italia|Uruguay
2017|Rusia|8|Alemania|Chile|Portugal|México
`;

function t(
  id: string,
  name: string,
  shortName: string,
  blurb: string,
  raw: string,
): Tournament {
  const editions = parseEditions(raw.trim().split("\n"));
  return {
    id,
    name,
    shortName,
    scope: "seleccion",
    since: editions[0]?.year ?? 0,
    blurb,
    editions,
  };
}

export const nationalTournaments: Tournament[] = [
  t("mundial", "Copa Mundial de la FIFA", "Mundial", "El torneo más grande del fútbol, disputado cada cuatro años desde 1930.", worldCup),
  t("copa-america", "Copa América", "Copa América", "El torneo de selecciones más antiguo del mundo, organizado por la CONMEBOL desde 1916.", copaAmerica),
  t("eurocopa", "Campeonato de Europa (UEFA)", "Eurocopa", "La Copa de Europa de selecciones, disputada desde 1960.", euro),
  t("copa-asiatica", "Copa Asiática (AFC)", "Copa Asiática", "El campeonato continental de Asia, disputado desde 1956.", asianCup),
  t("copa-africa", "Copa Africana de Naciones (CAF)", "Copa de África", "El torneo continental africano, disputado desde 1957.", afcon),
  t("copa-oceania", "Copa de las Naciones de la OFC", "Copa de Oceanía", "El campeonato continental de Oceanía, disputado desde 1973.", ofc),
  t("concacaf", "Campeonato de la CONCACAF / Copa Oro", "Copa CONCACAF", "El torneo de Norteamérica, Centroamérica y el Caribe, desde 1963.", concacaf),
  t("confederaciones", "Copa FIFA Confederaciones", "Confederaciones", "Torneo de campeones continentales, disputado entre 1992 y 2017.", confederations),
];
