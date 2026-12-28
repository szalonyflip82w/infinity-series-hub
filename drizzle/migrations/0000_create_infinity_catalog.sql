CREATE TABLE public.multiverses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.series (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  multiverse_id uuid NOT NULL REFERENCES public.multiverses(id) ON DELETE RESTRICT,
  name text NOT NULL,
  description text NOT NULL,
  average_year integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.films (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  series_id uuid REFERENCES public.series(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  release_year integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX series_multiverse_id_idx ON public.series (multiverse_id);
CREATE INDEX films_series_id_idx ON public.films (series_id);
CREATE INDEX multiverses_created_at_idx ON public.multiverses (created_at DESC);
CREATE INDEX series_created_at_idx ON public.series (created_at DESC);
CREATE INDEX films_created_at_idx ON public.films (created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.multiverses TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.series TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.films TO anon, authenticated;
GRANT ALL ON public.multiverses TO service_role;
GRANT ALL ON public.series TO service_role;
GRANT ALL ON public.films TO service_role;

ALTER TABLE public.multiverses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.series ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.films ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can manage multiverses" ON public.multiverses
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can manage series" ON public.series
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can manage films" ON public.films
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);