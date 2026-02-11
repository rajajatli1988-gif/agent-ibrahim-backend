-- Ensure RLS is enabled on properties
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Step 1: Remove the old "allow everyone" policy
DROP POLICY IF EXISTS "Allow all access" ON properties;

-- Step 2: Add 4 specific policies using branch ownership

-- SELECT: Users can see properties that belong to their branches
DROP POLICY IF EXISTS "Users can view own properties" ON properties;
CREATE POLICY "Users can view own properties"
  ON properties FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM branches
      WHERE branches.id = properties.branch_id
      AND branches.user_id = auth.uid()
    )
  );

-- INSERT: Users can only create properties under their own branches
DROP POLICY IF EXISTS "Users can create own properties" ON properties;
CREATE POLICY "Users can create own properties"
  ON properties FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM branches
      WHERE branches.id = properties.branch_id
      AND branches.user_id = auth.uid()
    )
  );

-- UPDATE: Users can only edit properties under their own branches
DROP POLICY IF EXISTS "Users can update own properties" ON properties;
CREATE POLICY "Users can update own properties"
  ON properties FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM branches
      WHERE branches.id = properties.branch_id
      AND branches.user_id = auth.uid()
    )
  );

-- DELETE: Users can only delete properties under their own branches
DROP POLICY IF EXISTS "Users can delete own properties" ON properties;
CREATE POLICY "Users can delete own properties"
  ON properties FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM branches
      WHERE branches.id = properties.branch_id
      AND branches.user_id = auth.uid()
    )
  );
