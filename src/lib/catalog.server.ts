import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type {
  Catalog,
  FilmInput,
  MultiverseInput,
  SeriesInput,
} from "./catalog.types";

function createPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!url || !key) {
    throw new Error("Połączenie z bazą danych nie jest skonfigurowane.");
  }

  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

function fail(action: string, error: unknown): never {
  console.error(`[INFINITY UNIVERSE] ${action}`, error);
  throw new Error(`Nie udało się ${action}.`);
}

export async function getCatalogData(): Promise<Catalog> {
  const supabase = createPublicClient();
  const [multiverses, series, films] = await Promise.all([
    supabase.from("multiverses").select("*").order("created_at", { ascending: false }),
    supabase.from("series").select("*").order("created_at", { ascending: false }),
    supabase.from("films").select("*").order("created_at", { ascending: false }),
  ]);

  const error = multiverses.error ?? series.error ?? films.error;
  if (error) fail("wczytać katalogu", error);

  return {
    multiverses: (multiverses.data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      createdAt: row.created_at,
    })),
    series: (series.data ?? []).map((row) => ({
      id: row.id,
      multiverseId: row.multiverse_id,
      name: row.name,
      description: row.description,
      averageYear: row.average_year,
      createdAt: row.created_at,
    })),
    films: (films.data ?? []).map((row) => ({
      id: row.id,
      seriesId: row.series_id,
      title: row.title,
      description: row.description,
      releaseYear: row.release_year,
      createdAt: row.created_at,
    })),
  };
}

export async function createMultiverseData(input: MultiverseInput) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("multiverses")
    .insert(input)
    .select("id")
    .single();
  if (error || !data) fail("zapisać multiwersum", error);
  return { id: data.id };
}

export async function updateMultiverseData(id: string, input: MultiverseInput) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("multiverses")
    .update(input)
    .eq("id", id)
    .select("id")
    .single();
  if (error || !data) fail("zaktualizować multiwersum", error);
  return { id: data.id };
}

export async function deleteMultiverseData(id: string) {
  const supabase = createPublicClient();
  const { count, error: countError } = await supabase
    .from("series")
    .select("id", { count: "exact", head: true })
    .eq("multiverse_id", id);
  if (countError) fail("sprawdzić serii multiwersum", countError);
  if ((count ?? 0) > 0) {
    throw new Error("Najpierw usuń lub przenieś serie przypisane do tego multiwersum.");
  }
  const { error } = await supabase.from("multiverses").delete().eq("id", id);
  if (error) fail("usunąć multiwersum", error);
  return { id };
}

export async function createSeriesData(input: SeriesInput) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("series")
    .insert({
      multiverse_id: input.multiverseId,
      name: input.name,
      description: input.description,
      average_year: input.averageYear,
    })
    .select("id")
    .single();
  if (error || !data) fail("zapisać serii", error);
  return { id: data.id };
}

export async function updateSeriesData(id: string, input: SeriesInput) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("series")
    .update({
      multiverse_id: input.multiverseId,
      name: input.name,
      description: input.description,
      average_year: input.averageYear,
    })
    .eq("id", id)
    .select("id")
    .single();
  if (error || !data) fail("zaktualizować serii", error);
  return { id: data.id };
}

export async function deleteSeriesData(id: string) {
  const supabase = createPublicClient();
  const { error } = await supabase.from("series").delete().eq("id", id);
  if (error) fail("usunąć serii", error);
  return { id };
}

export async function createFilmData(input: FilmInput) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("films")
    .insert({
      title: input.title,
      description: input.description,
      release_year: input.releaseYear,
      series_id: input.seriesId,
    })
    .select("id")
    .single();
  if (error || !data) fail("zapisać filmu", error);
  return { id: data.id };
}

export async function updateFilmData(id: string, input: FilmInput) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("films")
    .update({
      title: input.title,
      description: input.description,
      release_year: input.releaseYear,
      series_id: input.seriesId,
    })
    .eq("id", id)
    .select("id")
    .single();
  if (error || !data) fail("zaktualizować filmu", error);
  return { id: data.id };
}

export async function deleteFilmData(id: string) {
  const supabase = createPublicClient();
  const { error } = await supabase.from("films").delete().eq("id", id);
  if (error) fail("usunąć filmu", error);
  return { id };
}
