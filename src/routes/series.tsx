import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { SeriesCard } from "@/components/catalog-cards";
import { SeriesDialog } from "@/components/catalog-forms";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { CatalogError, CatalogNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.queries";

export const Route = createFileRoute("/series")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Serie — INFINITY UNIVERSE" },
      { name: "description", content: "Twórz, edytuj i przeglądaj serie oraz przypisane do nich filmy." },
      { property: "og:title", content: "Serie — INFINITY UNIVERSE" },
      { property: "og:description", content: "Twórz, edytuj i przeglądaj serie oraz przypisane do nich filmy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SeriesPage,
  errorComponent: CatalogError,
  notFoundComponent: CatalogNotFound,
});

function SeriesPage() {
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const hasMultiverses = catalog.multiverses.length > 0;
  const addButton = (
    <SeriesDialog
      multiverses={catalog.multiverses}
      trigger={<Button disabled={!hasMultiverses} title={!hasMultiverses ? "Najpierw utwórz multiwersum" : undefined}><Plus /> Dodaj serię</Button>}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Powiązane opowieści" title="Serie" description="Twórz serie, przypisuj je do jednego multiwersum i sprawdzaj wszystkie filmy należące do każdej z nich." action={addButton} />
      {catalog.series.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{catalog.series.map((series) => <SeriesCard key={series.id} series={series} catalog={catalog} />)}</div>
      ) : (
        <EmptyState
          title={hasMultiverses ? "Nie ma jeszcze żadnej serii" : "Najpierw utwórz multiwersum"}
          description={hasMultiverses ? "Dodaj pierwszą serię, podając jej nazwę, opis i średni rok akcji." : "Każda seria należy do jednego multiwersum. Utwórz świat, a następnie dodaj do niego pierwszą serię."}
          action={hasMultiverses ? addButton : <Button asChild><Link to="/multiverses">Przejdź do multiwersów</Link></Button>}
        />
      )}
    </div>
  );
}
