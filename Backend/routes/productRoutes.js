import express from "express";
import { createProduct, getAllProducts, getMyProducts, updateProduct, deleteProduct } from "../Controllers/productController.js";
import { protect } from "../Middleware/authMiddleware.js";
import { isFarmer } from "../Middleware/roleMiddleware.js";
import upload from "../Middleware/multer.js";

const productRouter = express.Router();

productRouter.get("/", getAllProducts);
productRouter.get("/my", protect, isFarmer, getMyProducts);
productRouter.post("/", protect, isFarmer, upload.single("image"), createProduct);
productRouter.put("/:id", protect, isFarmer, upload.single("image"), updateProduct);
productRouter.delete("/:id", protect, isFarmer, deleteProduct);

export default productRouter;
