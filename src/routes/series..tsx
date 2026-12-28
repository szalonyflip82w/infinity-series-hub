import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";

import { FilmCard } from "@/components/catalog-cards";
import { DeleteCatalogItem, FilmDialog, SeriesDialog } from "@/components/catalog-forms";
import { EmptyState } from "@/components/empty-state";
import { CatalogError, CatalogNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.queries";

export const Route = createFileRoute("/series/$id")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQueryOptions);
    if (!catalog.series.some((series) => series.id === params.id)) throw notFound();
    return catalog;
  },
  head: ({ loaderData, params }) => {
    const series = loaderData?.series.find((item) => item.id === params.id);
    const title = series ? `${series.name} — INFINITY UNIVERSE` : "Seria — INFINITY UNIVERSE";
    const description = series?.description ?? "Szczegóły serii i przypisane do niej filmy.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: SeriesDetailsPage,
  errorComponent: CatalogError,
  notFoundComponent: CatalogNotFound,
});

function SeriesDetailsPage() {
  const { id } = Route.useParams();
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const series = catalog.series.find((item) => item.id === id);
  if (!series) throw notFound();
  const multiverse = catalog.multiverses.find((item) => item.id === series.multiverseId);
  const films = catalog.films.filter((film) => film.seriesId === series.id);
  const addFilmButton = <FilmDialog seriesOptions={catalog.series} defaultSeriesId={series.id} trigger={<Button><Plus /> Dodaj film do serii</Button>} />;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <Button variant="ghost" className="mb-8 -ml-3 text-muted-foreground" asChild><Link to="/series"><ArrowLeft /> Wszystkie serie</Link></Button>
      <section className="hero-panel rounded-3xl border border-border p-6 sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            {multiverse ? <Link to="/multiverses/$id" params={{ id: multiverse.id }} className="text-xs font-semibold uppercase tracking-[0.22em] text-primary hover:underline">{multiverse.name}</Link> : null}
            <h1 className="mt-4 break-words font-display text-5xl font-bold leading-tight tracking-tight sm:text-6xl">{series.name}</h1>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">{series.description}</p>
            <div className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-primary/25 bg-primary/10 px-5 py-4">
              <CalendarDays className="h-5 w-5 text-primary" />
              <div><p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Średni rok akcji</p><p className="mt-1 font-display text-2xl font-bold text-primary">{series.averageYear}</p></div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <SeriesDialog series={series} multiverses={catalog.multiverses} trigger={<Button variant="outline"><Pencil /> Edytuj serię</Button>} />
            <DeleteCatalogItem kind="series" id={series.id} name={series.name} redirectTo="/series" trigger={<Button variant="outline" className="text-destructive-foreground"><Trash2 /> Usuń</Button>} />
          </div>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="series-films-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Pełna filmografia</p><h2 id="series-films-heading" className="mt-2 font-display text-3xl font-bold">Filmy w tej serii <span className="text-muted-foreground">({films.length})</span></h2></div>
          {addFilmButton}
        </div>
        {films.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{films.map((film) => <FilmCard key={film.id} film={film} catalog={catalog} showSeries={false} />)}</div>
        ) : (
          <EmptyState title="Ta seria nie ma jeszcze filmów" description="Dodaj pierwszy film. Zostanie on automatycznie przypisany do tej serii i pojawi się na tej stronie." action={addFilmButton} />
        )}
      </section>
    </div>
  );
}
