-- Add room support and admin access controls

CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  created_by UUID REFERENCES public.ctf_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT room_code_length CHECK (char_length(code) >= 3 AND char_length(code) <= 30)
);

ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ctf_users
  ADD COLUMN IF NOT EXISTS room_id UUID REFERENCES public.rooms(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_rooms_code ON public.rooms(code);
CREATE INDEX IF NOT EXISTS idx_ctf_users_room_id ON public.ctf_users(room_id);
CREATE INDEX IF NOT EXISTS idx_ctf_users_is_admin ON public.ctf_users(is_admin);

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
  u.lab_points;
