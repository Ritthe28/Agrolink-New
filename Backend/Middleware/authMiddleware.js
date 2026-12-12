import jwt from "jsonwebtoken";
import User from "../Models/User.js";

// Allow requests with a valid token and an active user account.
export const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "Sign in to continue" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }

  try {
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user || req.user.isActive === false) {
      return res.status(401).json({ success: false, message: "Account is unavailable" });
    }
    next();
  } catch {
    res.status(500).json({ success: false, message: "Could not verify the account" });
  }
};
