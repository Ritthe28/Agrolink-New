import api from "./api.js";

// Load the products listed in the public marketplace.
export const getAllProducts = () => {
  return api.get("/products");
};

// Load the signed-in farmer's listings.
export const getMyProducts = () => {
  return api.get("/products/my");
};

// Send a new product and its optional image.
export const createProduct = (formData) => {
  return api.post("/products", formData);
};

// Send changes for an existing listing.
export const updateProduct = (id, formData) => {
  return api.put("/products/" + id, formData);
};

// Remove a listing from the marketplace.
export const deleteProduct = (id) => {
  return api.delete("/products/" + id);
};
