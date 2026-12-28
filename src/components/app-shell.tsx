import { Link } from "@tanstack/react-router";
import { Orbit } from "lucide-react";
import type { ReactNode } from "react";

const navigation = [
  { to: "/", label: "Pulpit", exact: true },
  { to: "/multiverses", label: "Multiwersa", exact: false },
  { to: "/series", label: "Serie", exact: false },
  { to: "/films", label: "Filmy", exact: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-background min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="group flex items-center gap-3" aria-label="INFINITY UNIVERSE — pulpit">
              <span className="brand-mark flex h-10 w-10 items-center justify-center rounded-xl text-primary-foreground transition-transform group-hover:rotate-12">
                <Orbit className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <span className="font-display text-sm font-bold tracking-[0.22em] text-foreground">
                INFINITY <span className="text-primary">UNIVERSE</span>
              </span>
            </Link>
            <span className="hidden text-xs uppercase tracking-[0.2em] text-muted-foreground md:block">
              Katalog opowieści bez granic
            </span>
          </div>
          <nav aria-label="Główna nawigacja" className="flex gap-1 overflow-x-auto pb-1">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="font-display tracking-[0.16em] text-foreground/80">INFINITY UNIVERSE</span>
          <span>Twoje opowieści. Wszystkie światy. Jeden katalog.</span>
        </div>
      </footer>
    </div>
  );
}
