import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { reportLovableError } from "@/lib/lovable-error-reporting";

export function CatalogError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "catalog_route_error" });
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-2xl font-semibold">Nie udało się wczytać katalogu</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Spróbuj ponownie. Jeśli problem będzie się powtarzał, wróć do pulpitu.</p>
      <div className="mt-6 flex gap-2">
        <Button onClick={() => { router.invalidate(); reset(); }}>Spróbuj ponownie</Button>
        <Button variant="outline" asChild><Link to="/">Pulpit</Link></Button>
      </div>
    </div>
  );
}

export function CatalogNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold">Nie znaleziono tego elementu</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Element mógł zostać usunięty albo adres jest nieprawidłowy.</p>
      <Button className="mt-6" asChild><Link to="/">Wróć do pulpitu</Link></Button>
    </div>
  );
}
