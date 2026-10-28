import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Globe2, X } from "lucide-react";
import { findCountry, searchCountries, type Country } from "@/data/countries";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CountryFlag } from "@/components/CountryFlag";

interface CountrySelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  multiple?: boolean;
}

export function CountrySelect({ id, value, onChange, multiple = false }: CountrySelectProps) {
  const listId = useId();
  const [query, setQuery] = useState(multiple ? "" : value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const selected = value.split(",").map((name) => name.trim()).filter(Boolean);
  const country = multiple ? undefined : findCountry(value);
  const matches = searchCountries(query).filter((entry) => !multiple || !selected.includes(entry.name));

  useEffect(() => { setQuery(multiple ? "" : value); }, [value, multiple]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function select(entry: Country) {
    onChange(multiple ? [...selected, entry.name].join(", ") : entry.name);
    setQuery(multiple ? "" : entry.name);
    setOpen(false);
    setActive(0);
    inputRef.current?.focus();
  }

  return (
    <div className="relative min-w-0" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setOpen(false);
        setQuery(multiple ? "" : value);
      }
    }}>
      {multiple && selected.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {selected.map((name) => (
            <span key={name} className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-secondary pl-2 text-sm">
              <span aria-hidden="true"><CountryFlag country={name} /></span>
              <span className="min-w-0 break-words">{name}</span>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" aria-label={`Quitar ${name}`} title={`Quitar ${name}`} onClick={() => onChange(selected.filter((item) => item !== name).join(", "))}>
                <X />
              </Button>
            </span>
          ))}
        </div>
      )}
      <div className="flex min-h-10 items-center rounded-md border border-input bg-background focus-within:ring-1 focus-within:ring-ring">
        <span className="ml-3 shrink-0 text-lg" aria-hidden="true">{country && query === value ? <CountryFlag country={country.name} /> : <Globe2 className="size-4 text-muted-foreground" />}</span>
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          placeholder={multiple ? "Agregar país…" : "Buscar país…"}
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
          onFocus={() => { setOpen(true); setActive(0); }}
          onChange={(event) => { setQuery(event.target.value); setOpen(true); setActive(0); if (!multiple && !event.target.value) onChange(""); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              setActive((index) => Math.max(0, Math.min(matches.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))));
            } else if (event.key === "Enter") {
              event.preventDefault();
              const entry = matches[active];
              if (open && entry) select(entry);
            } else if (event.key === "Escape") {
              setOpen(false);
              setQuery(multiple ? "" : value);
            }
          }}
        />
        {(query || (!multiple && value)) ? (
          <Button type="button" variant="ghost" size="icon" className="mr-1 h-8 w-8 shrink-0" aria-label={`Limpiar ${id}`} title="Limpiar país" onClick={() => { setQuery(""); if (!multiple) onChange(""); setOpen(false); inputRef.current?.focus(); }}><X /></Button>
        ) : (
          <Button type="button" variant="ghost" size="icon" className="mr-1 h-8 w-8 shrink-0" aria-label={`Mostrar países ${id}`} title="Mostrar países" onClick={() => { inputRef.current?.focus(); setOpen(true); }}><ChevronDown /></Button>
        )}
      </div>
      {open && (
        <div ref={listRef} id={listId} role="listbox" className="absolute inset-x-0 top-full z-50 mt-1 max-h-52 overflow-y-auto overscroll-contain rounded-md border border-border bg-popover p-1 text-popover-foreground">
          {matches.length === 0 && <p role="status" className="px-3 py-3 text-sm text-muted-foreground">No se encontraron países.</p>}
          {matches.map((entry, index) => (
            <Button key={entry.code} id={`${listId}-${index}`} data-index={index} role="option" aria-selected={index === active} type="button" variant="ghost" className={cn("h-auto min-h-9 w-full justify-start whitespace-normal text-left", index === active && "bg-secondary text-secondary-foreground")} onMouseDown={(event) => event.preventDefault()} onClick={() => select(entry)} onMouseEnter={() => setActive(index)}>
              <span className="text-lg" aria-hidden="true"><CountryFlag country={entry.name} /></span><span className="min-w-0 break-words">{entry.name}</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}