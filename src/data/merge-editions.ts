/** Private edits replace the corresponding official year; the cutoff only hides other official editions. */
export function mergeEditions<T extends { year: number }>(official: T[], edits: T[], cutoff: number | null): T[] {
  const byYear = new Map(edits.map((edition) => [edition.year, edition]));
  const kept = official.filter((edition) => !(cutoff != null && edition.year >= cutoff) && !byYear.has(edition.year));
  return [...kept, ...byYear.values()].sort((a, b) => a.year - b.year);
}