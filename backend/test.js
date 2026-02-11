// ===========================================
// AGENT IBRAHIM — Test Runner
// Calls service functions and prints results.
// Uses the global (anon) Supabase client.
// ===========================================

import supabase from "./supabaseClient.js";
import { insertProperty, getAllProperties, getPropertiesByBranch } from "./properties.js";
import { createBranch, getAllBranches } from "./branches.js";

// --- TEST 1: Bad data (should be rejected) ---
console.log("=== TEST 1: Inserting BAD data (should fail) ===");
const badResult = await insertProperty(supabase, {
  title: "",
  price: -100,
  bedrooms: 3,
  bathrooms: 2,
  city: "",
});

if (!badResult.success) {
  console.log("Rejected (as expected). Errors:");
  badResult.errors.forEach((e) => console.log("  -", e));
} else {
  console.log("Unexpected: bad data was accepted!");
}

// --- TEST 2: Good data (should succeed) ---
console.log("\n=== TEST 2: Inserting GOOD data (should succeed) ===");
const goodResult = await insertProperty(supabase, {
  title: "Modern 2-Bedroom Flat in Manchester",
  price: 275000,
  bedrooms: 2,
  bathrooms: 1,
  city: "Manchester",
  description: "A bright and modern flat near the city centre.",
});

if (goodResult.success) {
  console.log("Saved successfully:", goodResult.data);
} else {
  console.log("Unexpected failure:", goodResult.errors);
}

// --- Read all properties back ---
console.log("\n=== Reading all properties from database ===");
const allResult = await getAllProperties(supabase);

if (allResult.success) {
  console.log(`Found ${allResult.data.length} property(s):`);
  console.log(allResult.data);
} else {
  console.log("Could not read properties:", allResult.errors);
}

// =============================================
// BRANCH TESTS
// =============================================

// --- TEST 3: Bad branch (should be rejected) ---
console.log("\n=== TEST 3: Inserting BAD branch (should fail) ===");
const badBranch = await createBranch(supabase, { name: "", city: "" });

if (!badBranch.success) {
  console.log("Rejected (as expected). Errors:");
  badBranch.errors.forEach((e) => console.log("  -", e));
} else {
  console.log("Unexpected: bad data was accepted!");
}

// --- TEST 4: Good branch (should succeed) ---
console.log("\n=== TEST 4: Inserting GOOD branch (should succeed) ===");
const goodBranch = await createBranch(supabase, {
  name: "London Office",
  city: "London",
});

if (goodBranch.success) {
  console.log("Saved successfully:", goodBranch.data);
} else {
  console.log("Unexpected failure:", goodBranch.errors);
}

// --- Read all branches back ---
console.log("\n=== Reading all branches from database ===");
const allBranches = await getAllBranches(supabase);

if (allBranches.success) {
  console.log(`Found ${allBranches.data.length} branch(es):`);
  console.log(allBranches.data);
} else {
  console.log("Could not read branches:", allBranches.errors);
}

// =============================================
// BRANCH-AWARE PROPERTY TESTS
// =============================================

// --- TEST 5: Insert property with branch_id ---
console.log("\n=== TEST 5: Inserting property WITH branch_id ===");
// Use the branch we just created in test 4
const branchId = goodBranch.success ? goodBranch.data[0].id : 1;
const linkedResult = await insertProperty(supabase, {
  title: "Cosy Studio in London",
  price: 180000,
  bedrooms: 0,
  bathrooms: 1,
  city: "London",
  description: "A compact studio flat, perfect for young professionals.",
  branch_id: branchId,
});

if (linkedResult.success) {
  console.log("Saved with branch_id:", linkedResult.data);
} else {
  console.log("Failed:", linkedResult.errors);
}

// --- TEST 6: Get properties for that branch ---
console.log(`\n=== TEST 6: Reading properties for branch ${branchId} ===`);
const branchProperties = await getPropertiesByBranch(supabase, branchId);

if (branchProperties.success) {
  console.log(`Found ${branchProperties.data.length} property(s) for branch ${branchId}:`);
  console.log(branchProperties.data);
} else {
  console.log("Failed:", branchProperties.errors);
}
