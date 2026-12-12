import express from "express";
import { cancelOrder, getFarmerOrders, getMyOrders, placeOrder } from "../Controllers/orderController.js";
import { protect } from "../Middleware/authMiddleware.js";
import { isBuyer, isFarmer } from "../Middleware/roleMiddleware.js";

const orderRouter = express.Router();

orderRouter.use(protect);
orderRouter.post("/place", isBuyer, placeOrder);
orderRouter.get("/my", isBuyer, getMyOrders);
orderRouter.put("/cancel/:orderId", isBuyer, cancelOrder);
orderRouter.get("/farmer", isFarmer, getFarmerOrders);

export default orderRouter;
