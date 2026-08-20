const path = require("path");
const dns = require("dns");
const mongoose = require("mongoose");

// MongoDB Atlas SRV DNS fix
dns.setServers(["8.8.8.8", "1.1.1.1"]);
dns.setDefaultResultOrder("ipv4first");

// Load backend/.env
require("dotenv").config({
  path: path.resolve(__dirname, ".env"),
});

const app = require("./src/app");

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI missing in backend/.env");
  process.exit(1);
}

async function startServer() {
  try {
    console.log("Connecting to MongoDB Atlas...");

    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 20000,
      connectTimeoutMS: 20000,
      socketTimeoutMS: 45000,
      family: 4,
    });

    console.log("✅ MongoDB connected successfully");

    const server = app.listen(PORT, () => {
      console.log(`✅ Dream Space IT API running on http://localhost:${PORT}`);
    });

    server.on("error", (error) => {
      console.error("❌ Server error:", error);
    });
  } catch (error) {
    console.error("❌ MongoDB connection failed:");
    console.error(error.message);

    // Do not silently finish server.js
    process.exit(1);
  }
}

mongoose.connection.on("connected", () => {
  console.log("Mongoose connection established");
});

mongoose.connection.on("error", (error) => {
  console.error("Mongoose connection error:", error.message);
});

mongoose.connection.on("disconnected", () => {
  console.log("MongoDB disconnected");
});

process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("MongoDB connection closed");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await mongoose.connection.close();
  process.exit(0);
});

// IMPORTANT: actually start the server
startServer();