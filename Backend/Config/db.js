import mongoose from "mongoose";

// Connect to MongoDB before starting the API server.
export const connectdb = async () => {
  try {
    const uri = process.env.MONGO_URI+"/Farmer-App" || "mongodb://localhost:27017/Farmer-App";
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};
