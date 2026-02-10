-- Add branch_id column to properties (nullable, so existing rows are not affected)
ALTER TABLE properties
  ADD COLUMN IF NOT EXISTS branch_id BIGINT;

-- Link branch_id to the branches table (a "foreign key")
-- This means branch_id must match an actual branch id, or be NULL
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'properties_branch_id_fkey'
  ) THEN
    ALTER TABLE properties
      ADD CONSTRAINT properties_branch_id_fkey
      FOREIGN KEY (branch_id) REFERENCES branches(id);
  END IF;
END
$$;
