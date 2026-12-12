import User from "../Models/User.js";
import bcrypt from "bcryptjs";
import validator from "validator";
import generateToken from "../utils/generateToken.js";

// Pick the account fields that are safe to send to the browser.
const publicUser = (user) => {
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
};

// Validate and register a new AgroLink user.
export const signup = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }
    if (typeof email !== "string" || !validator.isEmail(email.trim())) {
      return res.status(400).json({ success: false, message: "Enter a valid email address" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (typeof phone !== "string" || !/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: "Phone number must contain 10 digits" });
    }
    if (!["farmer", "consumer", "seller", "delivery"].includes(role)) {
      return res.status(400).json({ success: false, message: "Choose a valid account role" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ success: false, message: "Email is already registered" });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: await bcrypt.hash(password, 10),
      role
    });

    res.status(201).json({
      success: true,
      message: "Signup successful",
      token: generateToken(user._id, user.role),
      user: publicUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Email is already registered" });
    }
    res.status(500).json({ success: false, message: "Signup failed" });
  }
};

// Sign in an existing user and return the safe account fields.
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: "Account is disabled" });
    }

    res.json({
      success: true,
      message: "Login successful",
      token: generateToken(user._id, user.role),
      user: publicUser(user)
    });
  } catch {
    res.status(500).json({ success: false, message: "Login failed" });
  }
};
