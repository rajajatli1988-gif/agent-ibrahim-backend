-- Step 1: Remove the old "allow everyone" policy
DROP POLICY IF EXISTS "Allow all access" ON branches;

-- Step 2: Add 4 specific policies (one for each action)

-- SELECT: Users can only see their own branches
DROP POLICY IF EXISTS "Users can view own branches" ON branches;
CREATE POLICY "Users can view own branches"
  ON branches FOR SELECT
  USING (user_id = auth.uid());

-- INSERT: Users can only create branches assigned to themselves
DROP POLICY IF EXISTS "Users can create own branches" ON branches;
CREATE POLICY "Users can create own branches"
  ON branches FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- UPDATE: Users can only edit their own branches
DROP POLICY IF EXISTS "Users can update own branches" ON branches;
CREATE POLICY "Users can update own branches"
  ON branches FOR UPDATE
  USING (user_id = auth.uid());

-- DELETE: Users can only delete their own branches
DROP POLICY IF EXISTS "Users can delete own branches" ON branches;
CREATE POLICY "Users can delete own branches"
  ON branches FOR DELETE
  USING (user_id = auth.uid());
