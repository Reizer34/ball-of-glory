/** A saved setup appearing must not be mistaken for changing tournament. */
export function shouldLoadMatchSetup(previousEdition: string | null, edition: string, dirty: boolean): boolean {
  return previousEdition !== edition || !dirty;
}