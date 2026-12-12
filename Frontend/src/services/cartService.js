import api from "./api.js";

// Add the requested quantity of a product to the cart.
export const addToCart = (productId, quantity = 1) => {
  return api.post("/cart/add", { productId, quantity });
};

// Load the current buyer's cart.
export const getCart = () => {
  return api.get("/cart");
};

// Remove one product and its quantity from the cart.
export const removeFromCart = (productId) => {
  return api.delete("/cart/remove/" + productId);
};

// Set the quantity of an existing cart item.
export const updateCartQuantity = (productId, quantity) => {
  return api.put("/cart/update", { productId, quantity });
};
