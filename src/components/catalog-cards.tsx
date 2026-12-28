import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, Clapperboard, Pencil, Trash2 } from "lucide-react";

import { DeleteCatalogItem, FilmDialog, MultiverseDialog, SeriesDialog } from "@/components/catalog-forms";
import { Button } from "@/components/ui/button";
import type { Catalog, Film, Multiverse, Series } from "@/lib/catalog.types";

const iconButtonClass = "text-muted-foreground hover:bg-secondary hover:text-foreground";

export function SeriesCard({ series, catalog }: { series: Series; catalog: Catalog }) {
  const multiverse = catalog.multiverses.find((item) => item.id === series.multiverseId);
  const filmCount = catalog.films.filter((film) => film.seriesId === series.id).length;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-card/80 p-5 shadow-xl shadow-black/10 transition-colors hover:border-primary/50">
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {multiverse?.name ?? "Nieznane multiwersum"}
        </span>
        <div className="flex shrink-0 gap-1">
          <SeriesDialog
            series={series}
            multiverses={catalog.multiverses}
            trigger={<Button variant="ghost" size="icon" className={iconButtonClass} aria-label={`Edytuj serię ${series.name}`}><Pencil /></Button>}
          />
          <DeleteCatalogItem
            kind="series"
            id={series.id}
            name={series.name}
            trigger={<Button variant="ghost" size="icon" className={iconButtonClass} aria-label={`Usuń serię ${series.name}`}><Trash2 /></Button>}
          />
        </div>
      </div>
      <Link to="/series/$id" params={{ id: series.id }} className="font-display text-2xl font-bold leading-tight text-foreground transition-colors hover:text-primary">
        {series.name}
      </Link>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{series.description}</p>
      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Średni rok akcji</p>
          <p className="mt-1 font-display text-xl font-semibold text-foreground">{series.averageYear}</p>
        </div>
        <Link to="/series/$id" params={{ id: series.id }} className="flex items-center gap-1 text-sm font-medium text-primary">
          {filmCount} {filmCount === 1 ? "film" : "filmów"}<ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

export function FilmCard({ film, catalog, showSeries = true }: { film: Film; catalog: Catalog; showSeries?: boolean }) {
  const series = film.seriesId ? catalog.series.find((item) => item.id === film.seriesId) : undefined;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-card/80 p-5 shadow-xl shadow-black/10 transition-colors hover:border-primary/50">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
          <Clapperboard className="h-5 w-5" strokeWidth={1.6} />
        </div>
        <div className="flex shrink-0 gap-1">
          <FilmDialog
            film={film}
            seriesOptions={catalog.series}
            trigger={<Button variant="ghost" size="icon" className={iconButtonClass} aria-label={`Edytuj film ${film.title}`}><Pencil /></Button>}
          />
          <DeleteCatalogItem
            kind="film"
            id={film.id}
            name={film.title}
            trigger={<Button variant="ghost" size="icon" className={iconButtonClass} aria-label={`Usuń film ${film.title}`}><Trash2 /></Button>}
          />
        </div>
      </div>
      <h2 className="font-display text-2xl font-bold leading-tight text-foreground">{film.title}</h2>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {film.releaseYear !== null ? <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{film.releaseYear}</span> : <span>Rok premiery nieznany</span>}
        {showSeries ? (
          series ? (
            <Link to="/series/$id" params={{ id: series.id }} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:text-primary">{series.name}</Link>
          ) : (
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs">Bez serii</span>
          )
        ) : null}
      </div>
      <p className="mt-4 line-clamp-4 text-sm leading-6 text-muted-foreground">{film.description || "Brak opisu filmu."}</p>
    </article>
  );
}

export function MultiverseCard({ multiverse, catalog }: { multiverse: Multiverse; catalog: Catalog }) {
  const seriesCount = catalog.series.filter((series) => series.multiverseId === multiverse.id).length;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-card/80 p-5 shadow-xl shadow-black/10 transition-colors hover:border-primary/50">
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-foreground">Multiwersum</span>
        <div className="flex shrink-0 gap-1">
          <MultiverseDialog
            multiverse={multiverse}
            trigger={<Button variant="ghost" size="icon" className={iconButtonClass} aria-label={`Edytuj multiwersum ${multiverse.name}`}><Pencil /></Button>}
          />
          <DeleteCatalogItem
            kind="multiverse"
            id={multiverse.id}
            name={multiverse.name}
            trigger={<Button variant="ghost" size="icon" className={iconButtonClass} aria-label={`Usuń multiwersum ${multiverse.name}`}><Trash2 /></Button>}
          />
        </div>
      </div>
      <Link to="/multiverses/$id" params={{ id: multiverse.id }} className="font-display text-2xl font-bold leading-tight text-foreground transition-colors hover:text-primary">
        {multiverse.name}
      </Link>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{multiverse.description}</p>
      <div className="mt-auto pt-6">
        <Link to="/multiverses/$id" params={{ id: multiverse.id }} className="flex items-center justify-between text-sm font-medium text-primary">
          <span>{seriesCount} {seriesCount === 1 ? "seria" : "serii"}</span><ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
