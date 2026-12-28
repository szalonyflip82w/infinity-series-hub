import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { MultiverseCard } from "@/components/catalog-cards";
import { MultiverseDialog } from "@/components/catalog-forms";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { CatalogError, CatalogNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.queries";

export const Route = createFileRoute("/multiverses")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Multiwersa — INFINITY UNIVERSE" },
      { name: "description", content: "Twórz multiwersa i przypisuj do nich serie w INFINITY UNIVERSE." },
      { property: "og:title", content: "Multiwersa — INFINITY UNIVERSE" },
      { property: "og:description", content: "Twórz multiwersa i przypisuj do nich serie w INFINITY UNIVERSE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MultiversesPage,
  errorComponent: CatalogError,
  notFoundComponent: CatalogNotFound,
});

function MultiversesPage() {
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const addButton = <MultiverseDialog trigger={<Button><Plus /> Dodaj multiwersum</Button>} />;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Światy i zasady" title="Multiwersa" description="Każde multiwersum może zawierać wiele serii. Serie zawsze należą tylko do jednego świata." action={addButton} />
      {catalog.multiverses.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{catalog.multiverses.map((multiverse) => <MultiverseCard key={multiverse.id} multiverse={multiverse} catalog={catalog} />)}</div>
      ) : (
        <EmptyState title="Stwórz pierwsze multiwersum" description="Multiwersum to dom dla Twoich serii. Dodaj świat, a potem przypisuj do niego kolejne opowieści." action={addButton} />
      )}
    </div>
  );
}
