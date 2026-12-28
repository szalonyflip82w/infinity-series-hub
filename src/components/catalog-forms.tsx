import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createFilm,
  createMultiverse,
  createSeries,
  deleteFilm,
  deleteMultiverse,
  deleteSeries,
  updateFilm,
  updateMultiverse,
  updateSeries,
} from "@/lib/catalog.functions";
import {
  filmInputSchema,
  multiverseInputSchema,
  seriesInputSchema,
  type Film,
  type FilmInput,
  type Multiverse,
  type MultiverseInput,
  type Series,
  type SeriesInput,
} from "@/lib/catalog.types";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.";
}

function FormError({ children }: { children: ReactNode }) {
  return <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive-foreground">{children}</p>;
}

export function MultiverseDialog({
  multiverse,
  trigger,
}: {
  multiverse?: Multiverse;
  trigger: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const create = useServerFn(createMultiverse);
  const update = useServerFn(updateMultiverse);

  const resetForm = () => {
    setName(multiverse?.name ?? "");
    setDescription(multiverse?.description ?? "");
    setFormError(null);
  };

  const mutation = useMutation({
    mutationFn: (input: MultiverseInput) =>
      multiverse ? update({ data: { ...input, id: multiverse.id } }) : create({ data: input }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success(multiverse ? "Multiwersum zaktualizowane." : "Multiwersum utworzone.");
      setOpen(false);
    },
    onError: (error) => {
      setFormError(getErrorMessage(error));
      toast.error(getErrorMessage(error));
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) resetForm();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = multiverseInputSchema.safeParse({ name, description });
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "Sprawdź poprawność pól.");
      return;
    }
    setFormError(null);
    mutation.mutate(result.data);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="border-border bg-card text-card-foreground sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{multiverse ? "Edytuj multiwersum" : "Nowe multiwersum"}</DialogTitle>
          <DialogDescription>{multiverse ? "Zaktualizuj informacje o tym multiwersum." : "Stwórz świat, do którego przypiszesz serie."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="multiverse-name">Nazwa multiwersum <span className="text-primary">*</span></Label>
            <Input id="multiverse-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="np. Ziemia-616" required maxLength={160} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="multiverse-description">Opis multiwersum <span className="text-primary">*</span></Label>
            <Textarea id="multiverse-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Opisz zasady i klimat tego świata…" required maxLength={5000} rows={4} />
          </div>
          {formError ? <FormError>{formError}</FormError> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>Anuluj</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Zapisywanie…" : multiverse ? "Zapisz zmiany" : "Utwórz multiwersum"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SeriesDialog({
  series,
  multiverses,
  defaultMultiverseId,
  trigger,
}: {
  series?: Series;
  multiverses: Multiverse[];
  defaultMultiverseId?: string;
  trigger: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [averageYear, setAverageYear] = useState("");
  const [multiverseId, setMultiverseId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const create = useServerFn(createSeries);
  const update = useServerFn(updateSeries);

  const resetForm = () => {
    setName(series?.name ?? "");
    setDescription(series?.description ?? "");
    setAverageYear(series?.averageYear.toString() ?? "");
    setMultiverseId(series?.multiverseId ?? defaultMultiverseId ?? "");
    setFormError(null);
  };

  const mutation = useMutation({
    mutationFn: (input: SeriesInput) =>
      series ? update({ data: { ...input, id: series.id } }) : create({ data: input }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success(series ? "Seria zaktualizowana." : "Seria utworzona.");
      setOpen(false);
    },
    onError: (error) => {
      setFormError(getErrorMessage(error));
      toast.error(getErrorMessage(error));
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) resetForm();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = seriesInputSchema.safeParse({
      multiverseId,
      name,
      description,
      averageYear: averageYear.trim() ? Number(averageYear) : Number.NaN,
    });
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "Sprawdź poprawność pól.");
      return;
    }
    setFormError(null);
    mutation.mutate(result.data);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="border-border bg-card text-card-foreground sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{series ? "Edytuj serię" : "Nowa seria"}</DialogTitle>
          <DialogDescription>{series ? "Zmień informacje o serii lub przenieś ją do innego multiwersum." : "Dodaj nową serię i przypisz ją do multiwersum."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="series-name">Nazwa serii <span className="text-primary">*</span></Label>
            <Input id="series-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="np. Saga o nieskończoności" required maxLength={160} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="series-description">Opis serii <span className="text-primary">*</span></Label>
            <Textarea id="series-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Opisz wspólny wątek i klimat serii…" required maxLength={5000} rows={4} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="series-average-year">Średni rok akcji <span className="text-primary">*</span></Label>
              <Input id="series-average-year" type="number" step={1} value={averageYear} onChange={(event) => setAverageYear(event.target.value)} placeholder="np. 2026" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="series-multiverse">Multiwersum <span className="text-primary">*</span></Label>
              <Select value={multiverseId} onValueChange={setMultiverseId} required>
                <SelectTrigger id="series-multiverse" className="w-full">
                  <SelectValue placeholder="Wybierz multiwersum" />
                </SelectTrigger>
                <SelectContent>
                  {multiverses.map((multiverse) => (
                    <SelectItem key={multiverse.id} value={multiverse.id}>{multiverse.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {multiverses.length === 0 ? <p className="text-sm text-muted-foreground">Najpierw utwórz multiwersum w zakładce Multiwersa.</p> : null}
          {formError ? <FormError>{formError}</FormError> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>Anuluj</Button>
            <Button type="submit" disabled={mutation.isPending || multiverses.length === 0}>{mutation.isPending ? "Zapisywanie…" : series ? "Zapisz zmiany" : "Utwórz serię"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function FilmDialog({
  film,
  seriesOptions,
  defaultSeriesId,
  trigger,
}: {
  film?: Film;
  seriesOptions: Series[];
  defaultSeriesId?: string;
  trigger: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [releaseYear, setReleaseYear] = useState("");
  const [seriesId, setSeriesId] = useState("none");
  const [formError, setFormError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const create = useServerFn(createFilm);
  const update = useServerFn(updateFilm);

  const resetForm = () => {
    setTitle(film?.title ?? "");
    setDescription(film?.description ?? "");
    setReleaseYear(film?.releaseYear?.toString() ?? "");
    setSeriesId(film?.seriesId ?? defaultSeriesId ?? "none");
    setFormError(null);
  };

  const mutation = useMutation({
    mutationFn: (input: FilmInput) =>
      film ? update({ data: { ...input, id: film.id } }) : create({ data: input }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success(film ? "Film zaktualizowany." : "Film dodany do katalogu.");
      setOpen(false);
    },
    onError: (error) => {
      setFormError(getErrorMessage(error));
      toast.error(getErrorMessage(error));
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) resetForm();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = filmInputSchema.safeParse({
      title,
      description,
      releaseYear: releaseYear.trim() ? Number(releaseYear) : null,
      seriesId: seriesId === "none" ? null : seriesId,
    });
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "Sprawdź poprawność pól.");
      return;
    }
    setFormError(null);
    mutation.mutate(result.data);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="border-border bg-card text-card-foreground sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{film ? "Edytuj film" : "Nowy film"}</DialogTitle>
          <DialogDescription>{film ? "Zaktualizuj informacje o filmie i jego przypisanie do serii." : "Dodaj film do katalogu. Przypisanie do serii jest opcjonalne."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="film-title">Tytuł filmu <span className="text-primary">*</span></Label>
            <Input id="film-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="np. Ostatni horyzont" required maxLength={200} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="film-description">Opis filmu</Label>
            <Textarea id="film-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Krótki opis fabuły…" maxLength={5000} rows={4} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="film-release-year">Rok premiery</Label>
              <Input id="film-release-year" type="number" step={1} value={releaseYear} onChange={(event) => setReleaseYear(event.target.value)} placeholder="np. 2026" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="film-series">Seria <span className="font-normal text-muted-foreground">(opcjonalnie)</span></Label>
              <Select value={seriesId} onValueChange={setSeriesId}>
                <SelectTrigger id="film-series" className="w-full">
                  <SelectValue placeholder="Wybierz serię" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Bez serii</SelectItem>
                  {seriesOptions.map((series) => (
                    <SelectItem key={series.id} value={series.id}>{series.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {formError ? <FormError>{formError}</FormError> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>Anuluj</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Zapisywanie…" : film ? "Zapisz zmiany" : "Dodaj film"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type DeleteKind = "multiverse" | "series" | "film";

const deleteCopy: Record<DeleteKind, { title: string; description: string; success: string }> = {
  multiverse: {
    title: "Usunąć multiwersum?",
    description: "Multiwersum można usunąć tylko wtedy, gdy nie ma przypisanych serii. Tej operacji nie można cofnąć.",
    success: "Multiwersum usunięte.",
  },
  series: {
    title: "Usunąć serię?",
    description: "Filmy przypisane do tej serii pozostaną w katalogu, ale stracą przypisanie. Tej operacji nie można cofnąć.",
    success: "Seria usunięta.",
  },
  film: {
    title: "Usunąć film?",
    description: "Film zostanie trwale usunięty z katalogu. Tej operacji nie można cofnąć.",
    success: "Film usunięty.",
  },
};

export function DeleteCatalogItem({
  kind,
  id,
  name,
  redirectTo,
  trigger,
}: {
  kind: DeleteKind;
  id: string;
  name: string;
  redirectTo?: "/multiverses" | "/series" | "/films";
  trigger: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const removeMultiverse = useServerFn(deleteMultiverse);
  const removeSeries = useServerFn(deleteSeries);
  const removeFilm = useServerFn(deleteFilm);
  const copy = deleteCopy[kind];

  const mutation = useMutation({
    mutationFn: () => {
      if (kind === "multiverse") return removeMultiverse({ data: { id } });
      if (kind === "series") return removeSeries({ data: { id } });
      return removeFilm({ data: { id } });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success(copy.success);
      setOpen(false);
      if (redirectTo) await navigate({ to: redirectTo });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="border-border bg-card text-card-foreground">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-2xl">{copy.title}</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="font-semibold text-foreground">{name}</span>
            <span className="mt-2 block">{copy.description}</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>Anuluj</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={mutation.isPending}
            onClick={(event) => {
              event.preventDefault();
              mutation.mutate();
            }}
          >
            {mutation.isPending ? "Usuwanie…" : "Usuń"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
