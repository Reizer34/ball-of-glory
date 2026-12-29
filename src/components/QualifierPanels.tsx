import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TeamName } from "@/components/CountryFlag";
import type { ZoneQualified } from "@/data/qualifiers";

/** Selecciones que pasan de una zona de eliminatorias al torneo final. */
export function QualifiedPicker(props: {
  participants: string[];
  qualified: string[];
  slots: number;
  dirty: boolean;
  saving: boolean;
  warnings: string[];
  onSlots: (slots: number) => void;
  onChange: (qualified: string[]) => void;
  onSuggest: () => void;
  onSave: () => void;
}) {
  const { participants, qualified, slots } = props;
  const list = [...new Set([...participants, ...qualified])].sort((a, b) => a.localeCompare(b, "es"));
  return (
    <section className="surface-card space-y-3 p-4">
      <h2 className="text-2xl">Clasificados</h2>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <Label htmlFor="q-slots">Cupos de esta zona</Label>
          <Input id="q-slots" type="number" min={0} max={64} value={slots} className="w-28" onChange={(e) => props.onSlots(Number(e.target.value))} />
        </div>
        <Button type="button" variant="outline" onClick={props.onSuggest} disabled={!participants.length}>
          Sugerir según resultados
        </Button>
      </div>
      <p className={`text-sm ${qualified.length > slots ? "text-destructive" : "text-muted-foreground"}`} aria-live="polite">
        {qualified.length} de {slots} cupos ocupados.
      </p>
      {props.warnings.map((w) => <p key={w} className="rounded-md border border-accent/50 px-3 py-2 text-xs text-accent">{w}</p>)}
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">Agregá selecciones a los grupos o cargá partidos para elegir quién clasifica.</p>
      ) : (
        <ul className="grid max-h-80 gap-1 overflow-y-auto sm:grid-cols-2">
          {list.map((team) => (
            <li key={team}>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={qualified.includes(team)}
                  onChange={(e) => props.onChange(e.target.checked ? [...qualified, team] : qualified.filter((t) => t !== team))}
                />
                <TeamName name={team} />
              </label>
            </li>
          ))}
        </ul>
      )}
      <Button type="button" className="w-full" onClick={props.onSave} disabled={props.saving}>
        Guardar clasificados{props.dirty ? " *" : ""}
      </Button>
      <p className="text-xs text-muted-foreground">
        «Sugerir» usa el orden de cada tabla (tocá antes «Ordenar por puntos») y los ganadores de los repechajes. Podés corregir la lista a mano.
      </p>
    </section>
  );
}

/** Resumen, en el torneo final, de lo guardado en cada zona. */
export function QualifiedSummary(props: {
  zones: ZoneQualified[];
  total: number;
  teams: number;
  onDistribute: () => void;
}) {
  return (
    <div className="rounded-md border border-border p-3">
      <p className="text-sm font-semibold">Clasificados desde eliminatorias ({props.total} de {props.teams}, contando las sedes)</p>
      <ul className="my-2 space-y-2">
        {props.zones.filter((z) => z.teams.length).map(({ zone, teams }) => (
          <li key={zone.id} className="text-xs">
            <span className="font-semibold text-primary">{zone.name} ({teams.length}/{zone.slots})</span>
            <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1">{teams.map((t) => <TeamName key={t} name={t} />)}</span>
          </li>
        ))}
      </ul>
      {props.total > props.teams && <p className="mb-2 text-xs text-destructive">Hay más clasificados que lugares: revisá los cupos o subí los participantes.</p>}
      <Button type="button" size="sm" variant="outline" onClick={props.onDistribute}>Repartir en los grupos</Button>
    </div>
  );
}
