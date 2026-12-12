import api from "./api.js";

// Check out using cash on delivery.
export const placeOrder = () => {
  return api.post("/orders/place", { paymentMethod: "COD" });
};

// Load orders for the signed-in buyer.
export const getMyOrders = () => {
  return api.get("/orders/my");
};

// Load orders for the signed-in farmer's products.
export const getFarmerOrders = () => {
  return api.get("/orders/farmer");
};

// Cancel a placed order.
export const cancelOrder = (orderId) => {
  return api.put("/orders/cancel/" + orderId, {});
};
