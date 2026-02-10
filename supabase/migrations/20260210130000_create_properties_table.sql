-- Create the properties table (safe to run even if it already exists)
CREATE TABLE IF NOT EXISTS properties (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT,
  price INTEGER,
  bedrooms INTEGER,
  bathrooms INTEGER,
  city TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Allow all access (for development/testing only)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'properties' AND policyname = 'Allow all access'
  ) THEN
    CREATE POLICY "Allow all access" ON properties FOR ALL USING (true) WITH CHECK (true);
  END IF;
END
$$;
