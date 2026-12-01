const express = require("express");
const path = require("path");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const registrationsRoutes = require("./routes/registrations");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 5310;

const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-admin-passcode"],
  }),
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "Codestech Vista Expo Backend" });
});

app.use("/api/registrations", registrationsRoutes);
app.use("/api/admin", adminRoutes);

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI is not set in backend/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message || err);
  }

  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
}

start();

