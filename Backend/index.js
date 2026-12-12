import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectdb } from "./Config/db.js";
import authRouter from "./routes/authroutes.js";
import productRouter from "./routes/productRoutes.js";
import cartRouter from "./routes/cartRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import deliveryRouter from "./routes/deliverRoutes.js";

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Report whether the API server is running.
app.get("/", (req, res) => {
  res.json({ success: true, message: "Server is running" });
});

app.use("/api/users", authRouter);
app.use("/api/products", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", orderRouter);
app.use("/api/delivery", deliveryRouter);

// Return a JSON error for unknown routes.
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Return a JSON error for requests rejected by Express or Multer.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === "MulterError" || error.status === 400) {
    const message = error.type === "entity.parse.failed" ? "Invalid JSON" : error.message;
    return res.status(400).json({ success: false, message });
  }
  if (error.status === 413) {
    return res.status(400).json({ success: false, message: "Request is too large" });
  }
  res.status(500).json({ success: false, message: "Something went wrong" });
});

if (!process.env.JWT_SECRET) {
  console.error("Set JWT_SECRET in Backend/.env before starting AgroLink.");
  process.exit(1);
}

await connectdb();
app.listen(port,()=>{
  console.log("Server started");
  
});
