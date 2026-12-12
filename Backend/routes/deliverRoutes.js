import express from "express";
import { acceptDelivery, getAvailableOrders, getMyDeliveries, updateDeliveryStatus } from "../Controllers/deliveryController.js";
import { protect } from "../Middleware/authMiddleware.js";
import { isDelivery } from "../Middleware/roleMiddleware.js";

const deliveryRouter = express.Router();

deliveryRouter.use(protect, isDelivery);
deliveryRouter.get("/orders", getAvailableOrders);
deliveryRouter.get("/my", getMyDeliveries);
deliveryRouter.post("/accept/:orderId", acceptDelivery);
deliveryRouter.put("/status/:orderId", updateDeliveryStatus);

export default deliveryRouter;
