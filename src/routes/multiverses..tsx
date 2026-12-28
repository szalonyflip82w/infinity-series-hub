import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";

import { SeriesCard } from "@/components/catalog-cards";
import { DeleteCatalogItem, MultiverseDialog, SeriesDialog } from "@/components/catalog-forms";
import { EmptyState } from "@/components/empty-state";
import { CatalogError, CatalogNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.queries";

export const Route = createFileRoute("/multiverses/")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQueryOptions);
    if (!catalog.multiverses.some((multiverse) => multiverse.id === params.id)) throw notFound();
    return catalog;
  },
  head: ({ loaderData, params }) => {
    const multiverse = loaderData?.multiverses.find((item) => item.id === params.id);
    const title = multiverse ? `${multiverse.name} — INFINITY UNIVERSE` : "Multiwersum — INFINITY UNIVERSE";
    const description = multiverse?.description ?? "Szczegóły multiwersum i przypisane do niego serie.";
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
  component: MultiverseDetailsPage,
  errorComponent: CatalogError,
  notFoundComponent: CatalogNotFound,
});

function MultiverseDetailsPage() {
  const { id } = Route.useParams();
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const multiverse = catalog.multiverses.find((item) => item.id === id);
  if (!multiverse) throw notFound();
  const series = catalog.series.filter((item) => item.multiverseId === multiverse.id);
  const addSeriesButton = <SeriesDialog multiverses={catalog.multiverses} defaultMultiverseId={multiverse.id} trigger={<Button><Plus /> Dodaj serię</Button>} />;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <Button variant="ghost" className="mb-8 -ml-3 text-muted-foreground" asChild><Link to="/multiverses"><ArrowLeft /> Wszystkie multiwersa</Link></Button>
      <section className="hero-panel rounded-3xl border border-border p-6 sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Multiwersum</p>
            <h1 className="mt-4 break-words font-display text-5xl font-bold leading-tight tracking-tight sm:text-6xl">{multiverse.name}</h1>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">{multiverse.description}</p>
            <p className="mt-6 text-sm text-muted-foreground">{series.length} {series.length === 1 ? "przypisana seria" : "przypisanych serii"}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <MultiverseDialog multiverse={multiverse} trigger={<Button variant="outline"><Pencil /> Edytuj</Button>} />
            <DeleteCatalogItem kind="multiverse" id={multiverse.id} name={multiverse.name} redirectTo="/multiverses" trigger={<Button variant="outline" className="text-destructive-foreground"><Trash2 /> Usuń</Button>} />
          </div>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="multiverse-series-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Jeden świat, wiele opowieści</p><h2 id="multiverse-series-heading" className="mt-2 font-display text-3xl font-bold">Serie w tym multiwersum <span className="text-muted-foreground">({series.length})</span></h2></div>
          {addSeriesButton}
        </div>
        {series.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{series.map((item) => <SeriesCard key={item.id} series={item} catalog={catalog} />)}</div>
        ) : (
          <EmptyState title="To multiwersum nie ma jeszcze serii" description="Dodaj serię. Zostanie ona automatycznie przypisana do tego multiwersum, a później możesz przenieść ją do innego świata." action={addSeriesButton} />
        )}
      </section>
    </div>
  );
}
