import jwt from "jsonwebtoken";

// Create a token for authenticated requests.
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export default generateToken;
