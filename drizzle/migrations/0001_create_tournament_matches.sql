CREATE TABLE public.tournament_setups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  tournament_id TEXT NOT NULL,
  edition_label TEXT NOT NULL,
  year INTEGER NOT NULL,
  teams INTEGER NOT NULL DEFAULT 0,
  hosts TEXT[] NOT NULL DEFAULT '{}',
  group_mode TEXT NOT NULL DEFAULT 'auto',
  groups JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, tournament_id, edition_label)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournament_setups TO authenticated;
GRANT ALL ON public.tournament_setups TO service_role;
ALTER TABLE public.tournament_setups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own tournament setups" ON public.tournament_setups
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_tournament_setups_updated_at BEFORE UPDATE ON public.tournament_setups
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.tournament_matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  tournament_id TEXT NOT NULL,
  edition_label TEXT NOT NULL,
  year INTEGER NOT NULL,
  stage TEXT NOT NULL,
  group_name TEXT,
  home TEXT NOT NULL,
  away TEXT NOT NULL,
  home_goals INTEGER NOT NULL DEFAULT 0,
  away_goals INTEGER NOT NULL DEFAULT 0,
  home_pens INTEGER,
  away_pens INTEGER,
  extra_time BOOLEAN NOT NULL DEFAULT false,
  played_on DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT tournament_matches_stage_check CHECK (stage IN ('group','r32','r16','qf','sf','third','final')),
  CONSTRAINT tournament_matches_goals_check CHECK (home_goals >= 0 AND away_goals >= 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournament_matches TO authenticated;
GRANT ALL ON public.tournament_matches TO service_role;
ALTER TABLE public.tournament_matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own tournament matches" ON public.tournament_matches
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_tournament_matches_updated_at BEFORE UPDATE ON public.tournament_matches
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX tournament_matches_user_idx ON public.tournament_matches (user_id, tournament_id, edition_label);