import express from "express";
import { addToCart, getCart, removeFromCart, updateQuantity } from "../Controllers/cartController.js";
import { protect } from "../Middleware/authMiddleware.js";
import { isBuyer } from "../Middleware/roleMiddleware.js";

const cartRouter = express.Router();

cartRouter.use(protect, isBuyer);
cartRouter.get("/", getCart);
cartRouter.post("/add", addToCart);
cartRouter.put("/update", updateQuantity);
cartRouter.delete("/remove/:productId", removeFromCart);

export default cartRouter;
