import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Clapperboard, Layers3, Orbit, Sparkles } from "lucide-react";

import { FilmCard, SeriesCard } from "@/components/catalog-cards";
import { EmptyState } from "@/components/empty-state";
import { CatalogError, CatalogNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Pulpit — INFINITY UNIVERSE" },
      { name: "description", content: "Twoje multiwersa, serie i filmy w jednym filmowym katalogu." },
      { property: "og:title", content: "Pulpit — INFINITY UNIVERSE" },
      { property: "og:description", content: "Twoje multiwersa, serie i filmy w jednym filmowym katalogu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: CatalogError,
  notFoundComponent: CatalogNotFound,
});

function Index() {
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const recentSeries = catalog.series.slice(0, 3);
  const recentFilms = catalog.films.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <section className="hero-panel relative overflow-hidden rounded-3xl border border-border px-6 py-12 shadow-2xl shadow-black/20 sm:px-12 sm:py-16">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Katalog opowieści bez granic
          </div>
          <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-7xl">
            Każda opowieść.<br /><span className="text-primary">Jeden katalog.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Łącz filmy w serie, serie w multiwersa i odkrywaj powiązania między wszystkimi światami INFINITY UNIVERSE.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild><Link to="/series">Odkrywaj serie <ArrowRight /></Link></Button>
            <Button size="lg" variant="outline" asChild><Link to="/films">Zarządzaj filmami</Link></Button>
          </div>
        </div>
        <Orbit className="absolute -right-10 -top-12 h-72 w-72 text-primary/15 sm:h-96 sm:w-96" strokeWidth={0.7} aria-hidden="true" />
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Statystyki katalogu">
        <div className="stat-glow rounded-2xl border border-border bg-card/70 p-5">
          <div className="flex items-center gap-3 text-muted-foreground"><Layers3 className="h-5 w-5 text-primary" /><span className="text-sm">Multiwersa</span></div>
          <p className="mt-3 font-display text-4xl font-bold">{catalog.multiverses.length}</p>
        </div>
        <div className="stat-glow rounded-2xl border border-border bg-card/70 p-5">
          <div className="flex items-center gap-3 text-muted-foreground"><Sparkles className="h-5 w-5 text-primary" /><span className="text-sm">Serie</span></div>
          <p className="mt-3 font-display text-4xl font-bold">{catalog.series.length}</p>
        </div>
        <div className="stat-glow rounded-2xl border border-border bg-card/70 p-5">
          <div className="flex items-center gap-3 text-muted-foreground"><Clapperboard className="h-5 w-5 text-primary" /><span className="text-sm">Filmy</span></div>
          <p className="mt-3 font-display text-4xl font-bold">{catalog.films.length}</p>
        </div>
      </section>

      <section className="mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Ostatnio dodane</p><h2 className="mt-2 font-display text-3xl font-bold">Serie</h2></div>
          <Button variant="ghost" asChild><Link to="/series">Wszystkie serie <ArrowRight /></Link></Button>
        </div>
        {recentSeries.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{recentSeries.map((series) => <SeriesCard key={series.id} series={series} catalog={catalog} />)}</div>
        ) : (
          <EmptyState title="Zacznij od pierwszej serii" description="Najpierw utwórz multiwersum, a potem dodaj serię i przypisz do niej filmy." action={<Button asChild><Link to="/multiverses">Utwórz multiwersum <ArrowRight /></Link></Button>} />
        )}
      </section>

      {recentFilms.length > 0 ? (
        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Ostatnio dodane</p><h2 className="mt-2 font-display text-3xl font-bold">Filmy</h2></div>
            <Button variant="ghost" asChild><Link to="/films">Wszystkie filmy <ArrowRight /></Link></Button>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{recentFilms.map((film) => <FilmCard key={film.id} film={film} catalog={catalog} />)}</div>
        </section>
      ) : null}
    </div>
  );
}
