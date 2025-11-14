import User from "../models/User.model.js";
import logger from "../utils/logger.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
export const registerUser = async (req, res) => {
  try {
    const { username, email, password, wallet_address, usertype } = req.body;

    // Validation
    if (!username || !email || !password) {
      logger.warn("Registration failed: Missing fields");
      return res.status(400).json({ message: "All fields are required" });
    }

    // User exists?
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      logger.warn(`Registration failed: Email exists - ${email}`);
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      wallet_address,
      usertype: usertype || "Bidder",
    });

    logger.info(`User registered: ${newUser.id}`);

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        wallet_address: newUser.wallet_address,
        usertype: newUser.usertype,
      }
    });

  } catch (err) {
    logger.error(`Register Error: ${err.message}`);
    return res.status(500).json({ message: "Internal server error" });
  }
};


// LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { email, password, wallet_address } = req.body;

    if (!email || !password) {
      logger.warn("Login failed: Missing credentials");
      return res.status(400).json({ message: "Email & password required" });
    }

    // Check user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      logger.warn(`Login failed: User not found - ${email}`);
      return res.status(404).json({ message: "User not found" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.warn(`Login failed: Incorrect password - ${email}`);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Create JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.usertype },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    logger.info(`User logged in: ${user.id}`);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        wallet_address: user.wallet_address,
        usertype: user.usertype,
      },
    });

  } catch (err) {
    logger.error(`Login Error: ${err.message}`);
    return res.status(500).json({ message: "Internal server error" });
  }
};