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
export async function createBranch(supabase, branch) {
  const errors = validateBranch(branch);
  if (errors.length > 0) {
    return { success: false, data: null, errors };
  }

  const clean = {
    name: branch.name,
    city: branch.city,
  };

  const { data, error } = await supabase
    .from("branches")
    .insert(clean)
    .select();

  if (error) {
    return { success: false, data: null, errors: [error.message] };
  }

  return { success: true, data, errors: [] };
}

// Read all branches from the database (paginated)
export async function getAllBranches(supabase, { page = 1, limit = 20 } = {}) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const { data, error } = await supabase
    .from("branches")
    .select("*")
    .range(from, to);

  if (error) {
    return { success: false, data: null, errors: [error.message] };
  }

  return { success: true, data, pagination: { page, limit }, errors: [] };
}
