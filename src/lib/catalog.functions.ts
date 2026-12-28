import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  createFilmData,
  createMultiverseData,
  createSeriesData,
  deleteFilmData,
  deleteMultiverseData,
  deleteSeriesData,
  getCatalogData,
  updateFilmData,
  updateMultiverseData,
  updateSeriesData,
} from "./catalog.server";
import {
  filmInputSchema,
  idSchema,
  multiverseInputSchema,
  seriesInputSchema,
} from "./catalog.types";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => getCatalogData());

export const createMultiverse = createServerFn({ method: "POST" })
  .inputValidator((data) => multiverseInputSchema.parse(data))
  .handler(async ({ data }) => createMultiverseData(data));

export const updateMultiverse = createServerFn({ method: "POST" })
  .inputValidator((data) => multiverseInputSchema.extend({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { id, ...input } = data;
    return updateMultiverseData(id, input);
  });

export const deleteMultiverse = createServerFn({ method: "POST" })
  .inputValidator((data) => idSchema.parse(data))
  .handler(async ({ data }) => deleteMultiverseData(data.id));

export const createSeries = createServerFn({ method: "POST" })
  .inputValidator((data) => seriesInputSchema.parse(data))
  .handler(async ({ data }) => createSeriesData(data));

export const updateSeries = createServerFn({ method: "POST" })
  .inputValidator((data) => seriesInputSchema.extend({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { id, ...input } = data;
    return updateSeriesData(id, input);
  });

export const deleteSeries = createServerFn({ method: "POST" })
  .inputValidator((data) => idSchema.parse(data))
  .handler(async ({ data }) => deleteSeriesData(data.id));

export const createFilm = createServerFn({ method: "POST" })
  .inputValidator((data) => filmInputSchema.parse(data))
  .handler(async ({ data }) => createFilmData(data));

export const updateFilm = createServerFn({ method: "POST" })
  .inputValidator((data) => filmInputSchema.extend({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { id, ...input } = data;
    return updateFilmData(id, input);
  });

export const deleteFilm = createServerFn({ method: "POST" })
  .inputValidator((data) => idSchema.parse(data))
  .handler(async ({ data }) => deleteFilmData(data.id));
