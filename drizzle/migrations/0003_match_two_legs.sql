ALTER TABLE public.tournament_matches ADD COLUMN leg SMALLINT CHECK (leg IN (1, 2));
COMMENT ON COLUMN public.tournament_matches.leg IS 'Two-legged tie: 1 = ida, 2 = vuelta; null = single match.';