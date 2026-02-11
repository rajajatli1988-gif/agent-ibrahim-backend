-- Add user_id column to branches (nullable, so existing rows are not affected)
ALTER TABLE branches
  ADD COLUMN IF NOT EXISTS user_id UUID;

-- Link user_id to the Supabase auth.users table (a "foreign key")
-- This means user_id must match a real user, or be NULL
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'branches_user_id_fkey'
  ) THEN
    ALTER TABLE branches
      ADD CONSTRAINT branches_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users(id);
  END IF;
END
$$;
