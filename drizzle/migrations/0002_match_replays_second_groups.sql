ALTER TABLE public.tournament_matches DROP CONSTRAINT tournament_matches_stage_check;
ALTER TABLE public.tournament_matches ADD CONSTRAINT tournament_matches_stage_check CHECK (stage IN ('group','group2','r32','r16','qf','sf','third','final'));
ALTER TABLE public.tournament_matches ADD COLUMN is_replay BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.tournament_setups ADD COLUMN second_groups JSONB NOT NULL DEFAULT '[]'::jsonb;