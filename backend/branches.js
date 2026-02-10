import supabase from "./supabaseClient.js";

// Check that a branch has valid data before saving
function validateBranch(branch) {
  const errors = [];

  if (!branch.name || typeof branch.name !== "string" || branch.name.trim() === "") {
    errors.push("name is required and must be text");
  }

  if (!branch.city || typeof branch.city !== "string" || branch.city.trim() === "") {
    errors.push("city is required and must be text");
  }

  return errors;
}

// Insert a single branch into the database
export async function createBranch(branch) {
  const errors = validateBranch(branch);
  if (errors.length > 0) {
    return { success: false, data: null, errors };
  }

  const { data, error } = await supabase
    .from("branches")
    .insert(branch)
    .select();

  if (error) {
    return { success: false, data: null, errors: [error.message] };
  }

  return { success: true, data, errors: [] };
}

// Read all branches from the database
export async function getAllBranches() {
  const { data, error } = await supabase
    .from("branches")
    .select("*");

  if (error) {
    return { success: false, data: null, errors: [error.message] };
  }

  return { success: true, data, errors: [] };
}
