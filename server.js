import express from "express";
import cors from "cors";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import { initUserRoutes } from "./routes/userRoutes.js";

dotenv.config();
const app = express();
app.use(cors({
  origin: "https://serene-care1.vercel.app",
  credentials: true
}));
app.use(express.json());

// === MongoDB Connection ===
const url = process.env.MONGO_URI;
if (!url) {
  console.error("❌ MONGO_URI not set in .env");
  process.exit(1);
}

const client = new MongoClient(url);
const dbName = "health";
let db;

async function connectDB() {
  try {
    await client.connect();
    db = client.db(dbName);
    console.log("✅ Connected to MongoDB Atlas (health database)");

    // Initialize modular user routes with db
    app.use("/api", initUserRoutes(db));
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  }
}
connectDB();

// === Appointment Routes ===

// POST /api/appointments
app.post("/api/appointments", async (req, res) => {
  try {
    if (!db) throw new Error("DB not connected");
    const collection = db.collection("appointments");

    const appointment = req.body;

    if (
      !appointment.name ||
      !appointment.email ||
      !appointment.doctor ||
      !appointment.date ||
      !appointment.time ||
      !appointment.reason
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    appointment.created_at = new Date();
    const result = await collection.insertOne(appointment);
    res.status(201).json({ message: "✅ Appointment booked successfully!", id: result.insertedId });
  } catch (err) {
    console.error("❌ Error saving appointment:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/appointments
app.get("/api/appointments", async (req, res) => {
  try {
    if (!db) throw new Error("DB not connected");
    const collection = db.collection("appointments");

    const appointments = await collection.find({}).sort({ created_at: -1 }).toArray();
    res.status(200).json(appointments);
  } catch (err) {
    console.error("❌ Error fetching appointments:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Root endpoint
app.get("/", (req, res) => {
  res.send("✅ Appointment Backend is Running 🚀");
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
