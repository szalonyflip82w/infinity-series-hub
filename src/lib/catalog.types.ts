import { z } from "zod";

export type Multiverse = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
};

export type Series = {
  id: string;
  multiverseId: string;
  name: string;
  description: string;
  averageYear: number;
  createdAt: string;
};

export type Film = {
  id: string;
  seriesId: string | null;
  title: string;
  description: string;
  releaseYear: number | null;
  createdAt: string;
};

export type Catalog = {
  multiverses: Multiverse[];
  series: Series[];
  films: Film[];
};

export const multiverseInputSchema = z.object({
  name: z.string().trim().min(1, "Podaj nazwę multiwersum.").max(160),
  description: z.string().trim().min(1, "Podaj opis multiwersum.").max(5000),
});

export const seriesInputSchema = z.object({
  multiverseId: z.string().uuid("Wybierz multiwersum."),
  name: z.string().trim().min(1, "Podaj nazwę serii.").max(160),
  description: z.string().trim().min(1, "Podaj opis serii.").max(5000),
  averageYear: z.number().int("Średni rok akcji musi być liczbą całkowitą."),
});

export const filmInputSchema = z.object({
  title: z.string().trim().min(1, "Podaj tytuł filmu.").max(200),
  description: z.string().trim().max(5000),
  releaseYear: z.number().int("Rok premiery musi być liczbą całkowitą.").nullable(),
  seriesId: z.string().uuid().nullable(),
});

export const idSchema = z.object({ id: z.string().uuid() });

export type MultiverseInput = z.infer<typeof multiverseInputSchema>;
export type SeriesInput = z.infer<typeof seriesInputSchema>;
export type FilmInput = z.infer<typeof filmInputSchema>;
