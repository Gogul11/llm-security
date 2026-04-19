-- Add profile and scoring fields for assessments and labs

ALTER TABLE public.ctf_users
  ADD COLUMN IF NOT EXISTS rollno TEXT,
  ADD COLUMN IF NOT EXISTS name TEXT,
  ADD COLUMN IF NOT EXISTS challenge_points INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS lab_points INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS idx_ctf_users_rollno_unique
  ON public.ctf_users(rollno)
  WHERE rollno IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.lab_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.ctf_users(id) ON DELETE CASCADE,
  lab_id TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  attempts INTEGER NOT NULL DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  UNIQUE(user_id, lab_id)
);

CREATE INDEX IF NOT EXISTS idx_lab_progress_user_id ON public.lab_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_lab_progress_lab_id ON public.lab_progress(lab_id);
CREATE INDEX IF NOT EXISTS idx_lab_progress_completed ON public.lab_progress(is_completed, completed_at);

ALTER TABLE public.lab_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own lab progress" ON public.lab_progress
  FOR SELECT USING (auth.uid()::TEXT = user_id::TEXT);

CREATE POLICY "Users can insert own lab progress" ON public.lab_progress
  FOR INSERT WITH CHECK (auth.uid()::TEXT = user_id::TEXT);

CREATE POLICY "Users can update own lab progress" ON public.lab_progress
  FOR UPDATE USING (auth.uid()::TEXT = user_id::TEXT);

CREATE OR REPLACE FUNCTION update_user_stats_on_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_completed = TRUE AND OLD.is_completed = FALSE THEN
    UPDATE public.ctf_users
    SET
      total_flags_captured = total_flags_captured + 1,
      total_hints_used = total_hints_used + NEW.hints_used,
      total_time_spent = total_time_spent + NEW.time_spent,
      challenge_points = challenge_points + 20,
      updated_at = NOW()
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_user_lab_points_on_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_completed = TRUE AND (
    TG_OP = 'INSERT' OR COALESCE(OLD.is_completed, FALSE) = FALSE
  ) THEN
    UPDATE public.ctf_users
    SET
      lab_points = lab_points + 10,
      updated_at = NOW()
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_user_lab_points ON public.lab_progress;

CREATE TRIGGER trigger_update_user_lab_points
  AFTER INSERT OR UPDATE ON public.lab_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_user_lab_points_on_completion();

CREATE OR REPLACE VIEW public.leaderboard AS
SELECT
  u.id,
  u.username,
  u.rollno,
  u.name,
  u.display_name,
  u.avatar_url,
  u.total_flags_captured,
  u.total_hints_used,
  u.total_time_spent,
  u.challenge_points,
  u.lab_points,
  COUNT(DISTINCT lp.level_id) FILTER (WHERE lp.is_completed = TRUE) as levels_completed,
  COUNT(DISTINCT lab.lab_id) FILTER (WHERE lab.is_completed = TRUE) as labs_completed,
  MIN(lp.completed_at) as first_flag_at,
  MAX(lp.completed_at) as last_flag_at,
  (u.challenge_points + u.lab_points)::INTEGER as score
FROM public.ctf_users u
LEFT JOIN public.level_progress lp ON u.id = lp.user_id
LEFT JOIN public.lab_progress lab ON u.id = lab.user_id
GROUP BY
  u.id,
  u.username,
  u.rollno,
  u.name,
  u.display_name,
  u.avatar_url,
  u.total_flags_captured,
  u.total_hints_used,
  u.total_time_spent,
  u.challenge_points,
  u.lab_points
ORDER BY score DESC, u.challenge_points DESC, u.lab_points DESC, u.total_time_spent ASC;

CREATE OR REPLACE FUNCTION get_user_rank(p_user_id UUID)
RETURNS TABLE (
  rank BIGINT,
  total_users BIGINT,
  percentile NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  WITH ranked_users AS (
    SELECT
      id,
      ROW_NUMBER() OVER (
        ORDER BY
          (challenge_points + lab_points)::INTEGER DESC,
          challenge_points DESC,
          lab_points DESC,
          total_time_spent ASC
      ) as user_rank
    FROM public.ctf_users
  ),
  user_stats AS (
    SELECT
      user_rank as rank,
      (SELECT COUNT(*) FROM public.ctf_users) as total_users
    FROM ranked_users
    WHERE id = p_user_id
  )
  SELECT
    rank::BIGINT,
    total_users::BIGINT,
    ROUND((rank::NUMERIC / NULLIF(total_users, 0)::NUMERIC) * 100, 2) as percentile
  FROM user_stats;
END;
$$ LANGUAGE plpgsql;
