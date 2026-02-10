import supabase from "./supabaseClient.js";

// Check that a property has valid data before saving
function validateProperty(property) {
  const errors = [];

  if (!property.title || typeof property.title !== "string" || property.title.trim() === "") {
    errors.push("title is required and must be text");
  }

  if (typeof property.price !== "number" || property.price <= 0) {
    errors.push("price is required and must be a number greater than 0");
  }

  if (typeof property.bedrooms !== "number" || property.bedrooms < 0) {
    errors.push("bedrooms must be a number, 0 or more");
  }

  if (typeof property.bathrooms !== "number" || property.bathrooms < 0) {
    errors.push("bathrooms must be a number, 0 or more");
  }

  if (!property.city || typeof property.city !== "string" || property.city.trim() === "") {
    errors.push("city is required and must be text");
  }

  // branch_id is optional, but if provided it must be a positive number
  if (property.branch_id !== undefined && property.branch_id !== null) {
    if (typeof property.branch_id !== "number" || property.branch_id <= 0) {
      errors.push("branch_id must be a positive number (or omit it)");
    }
  }

  return errors;
}

// Insert a single property into the database
export async function insertProperty(property) {
  const errors = validateProperty(property);
  if (errors.length > 0) {
    return { success: false, data: null, errors };
  }

  const { data, error } = await supabase
    .from("properties")
    .insert(property)
    .select();

  if (error) {
    return { success: false, data: null, errors: [error.message] };
  }

  return { success: true, data, errors: [] };
}

// Read all properties from the database
export async function getAllProperties() {
  const { data, error } = await supabase
    .from("properties")
    .select("*");

  if (error) {
    return { success: false, data: null, errors: [error.message] };
  }

  return { success: true, data, errors: [] };
}

// Read properties that belong to a specific branch
export async function getPropertiesByBranch(branchId) {
  if (typeof branchId !== "number" || branchId <= 0) {
    return { success: false, data: null, errors: ["branchId must be a positive number"] };
  }

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("branch_id", branchId);

  if (error) {
    return { success: false, data: null, errors: [error.message] };
  }

  return { success: true, data, errors: [] };
}
