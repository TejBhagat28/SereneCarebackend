// routes/userRoutes.js
import express from "express";
import User from "../models/User.js";

const router = express.Router();

let userModel; // to be initialized with db

export const initUserRoutes = (db) => {
  userModel = new User(db);

  // POST /api/register
  router.post("/register", async (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password)
        return res.status(400).json({ message: "All fields required" });

      const result = await userModel.createUser({ name, email, password });
      res.status(201).json({
        message: "✅ User registered successfully!",
        id: result.insertedId,
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ message: err.message });
    }
  });

  // POST /api/login
  router.post("/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password)
        return res.status(400).json({ message: "Email and password required" });

      const user = await userModel.findByEmail(email);
      if (!user || user.password !== password)
        return res.status(401).json({ message: "Invalid email or password" });

      res.status(200).json({
        message: "✅ Login successful",
        user: { name: user.name, email: user.email },
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ message: "Server error" });
    }
  });

  return router;
};
