import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { FilmCard } from "@/components/catalog-cards";
import { FilmDialog } from "@/components/catalog-forms";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { CatalogError, CatalogNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.queries";

export const Route = createFileRoute("/films")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Filmy — INFINITY UNIVERSE" },
      { name: "description", content: "Zarządzaj filmami i przypisuj je do serii w INFINITY UNIVERSE." },
      { property: "og:title", content: "Filmy — INFINITY UNIVERSE" },
      { property: "og:description", content: "Zarządzaj filmami i przypisuj je do serii w INFINITY UNIVERSE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FilmsPage,
  errorComponent: CatalogError,
  notFoundComponent: CatalogNotFound,
});

function FilmsPage() {
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const addButton = <FilmDialog seriesOptions={catalog.series} trigger={<Button><Plus /> Dodaj film</Button>} />;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Katalog filmowy" title="Filmy" description="Dodawaj produkcje, edytuj ich opisy i przypisuj je do odpowiednich serii. Film może też istnieć samodzielnie." action={addButton} />
      {catalog.films.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{catalog.films.map((film) => <FilmCard key={film.id} film={film} catalog={catalog} />)}</div>
      ) : (
        <EmptyState title="Katalog filmów jest pusty" description="Dodaj pierwszy film. Przy zapisie możesz od razu wybrać istniejącą serię albo zostawić film bez przypisania." action={addButton} />
      )}
    </div>
  );
}
