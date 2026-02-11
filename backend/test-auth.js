// ===========================================
// AGENT IBRAHIM — Full Auth Flow Test
// Signs up a user, gets a JWT, and tests
// authenticated API requests.
// ===========================================

import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config();

const API = "http://localhost:3000";
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Helper: make API requests
async function api(method, path, token, body) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (token) options.headers.Authorization = `Bearer ${token}`;
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${API}${path}`, options);
  return res.json();
}

// --- Step 1: Test unauthenticated request ---
console.log("=== STEP 1: Unauthenticated request (should fail) ===");
const noAuth = await api("GET", "/api/branches", null);
console.log("Result:", noAuth);

// --- Step 2: Sign up a test user ---
console.log("\n=== STEP 2: Signing up test user ===");
const testEmail = `testuser${Date.now()}@test.com`;
const testPassword = "TestPassword123!";

const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
  email: testEmail,
  password: testPassword,
});

if (signUpError) {
  console.error("Sign-up failed:", signUpError.message);
  process.exit(1);
}

const token = signUpData.session.access_token;
const userId = signUpData.user.id;
console.log("User created:", testEmail);
console.log("User ID:", userId);
console.log("JWT token:", token.slice(0, 30) + "...");

// --- Step 3: Create a branch (authenticated) ---
console.log("\n=== STEP 3: Creating branch (authenticated) ===");
const branchResult = await api("POST", "/api/branches", token, {
  name: "Auth Test Office",
  city: "Birmingham",
  user_id: userId,
});
console.log("Result:", branchResult);

const branchId = branchResult.success ? branchResult.data[0].id : null;

// --- Step 4: Create a property under that branch ---
if (branchId) {
  console.log("\n=== STEP 4: Creating property under branch ===");
  const propResult = await api("POST", "/api/properties", token, {
    title: "Auth Test Property",
    price: 350000,
    bedrooms: 2,
    bathrooms: 1,
    city: "Birmingham",
    description: "Created during auth flow test.",
    branch_id: branchId,
  });
  console.log("Result:", propResult);
}

// --- Step 5: Read branches (should only see our own) ---
console.log("\n=== STEP 5: Reading branches (should see only ours) ===");
const branches = await api("GET", "/api/branches", token);
console.log("Result:", branches);

// --- Step 6: Read properties (should only see our own) ---
console.log("\n=== STEP 6: Reading properties (should see only ours) ===");
const properties = await api("GET", "/api/properties", token);
console.log("Result:", properties);

// --- Summary ---
console.log("\n=== SUMMARY ===");
console.log("Step 1 (no auth):", noAuth.success ? "FAIL - should have been blocked" : "PASS - blocked");
console.log("Step 3 (create branch):", branchResult.success ? "PASS" : "FAIL");
console.log("Step 5 (read branches):", branches.success ? `PASS - ${branches.data.length} branch(es)` : "FAIL");
console.log("Step 6 (read properties):", properties.success ? `PASS - ${properties.data.length} property(s)` : "FAIL");
