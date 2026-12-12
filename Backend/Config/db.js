import mongoose from "mongoose";

// Connect to MongoDB before starting the API server.
export const connectdb = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://localhost:27017/Farmer-App";
    const options = { serverSelectionTimeoutMS: 5000 };

    // Keep URI options intact and use the existing database for host-only URIs.
    if (!/^mongodb(?:\+srv)?:\/\/[^/?#]+\/[^/?#]+/.test(uri)) {
      options.dbName = "Farmer-App";
    }

    await mongoose.connect(uri, options);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};
