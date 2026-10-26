export type Placement = { team: string; place: number };

export function stageForPlace(place: number, teams: number): string {
  if (place === 1) return "Campeón";
  if (place === 2) return "Subcampeón";
  if (place === 3) return "Tercer lugar";
  if (place === 4) return "Cuarto lugar";
  if (place <= 8 && teams >= 8) return "Cuartos de final";
  if (place <= 16 && teams >= 24) return "Octavos de final";
  if (place <= 32 && teams >= 48) return "Dieciseisavos de final";
  return "Fase de grupos";
}

export function readPlacements(value: unknown): Placement[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) => {
    if (!item || typeof item !== "object" || !("team" in item) || !("place" in item)) return [];
    return typeof item.team === "string" && typeof item.place === "number"
      ? [{ team: item.team, place: item.place }]
      : [];
  });
}

export function validatePlacements(teams: number, results: Placement[]): void {
  if (!Number.isInteger(teams) || teams < 2 || teams > 64) throw new Error("La cantidad de selecciones debe estar entre 2 y 64.");
  const names = new Set<string>();
  const places = new Set<number>();
  for (const result of results) {
    if (!Number.isInteger(result.place) || result.place < 1 || result.place > teams) throw new Error("Hay un puesto fuera de la cantidad de participantes.");
    const name = result.team.trim().toLocaleLowerCase("es");
    if (!name) throw new Error("Elegí una selección para cada puesto cargado.");
    if (names.has(name)) throw new Error(`${result.team} aparece en más de un puesto.`);
    if (places.has(result.place)) throw new Error(`El puesto ${result.place} está repetido.`);
    names.add(name);
    places.add(result.place);
  }
}