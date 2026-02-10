-- Create the branches table (safe to run even if it already exists)
CREATE TABLE IF NOT EXISTS branches (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

-- Allow all access (for development/testing only)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'branches' AND policyname = 'Allow all access'
  ) THEN
    CREATE POLICY "Allow all access" ON branches FOR ALL USING (true) WITH CHECK (true);
  END IF;
END
$$;
