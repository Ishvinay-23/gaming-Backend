// server.js
import express from "express";
import cors from "cors";
import router from "./route.js";
import sequelize from "./config/db.js";
import "./models/index.model.js";
import http from "http";
import { initializeWebSocket } from "./utils/websocket.js";

const app = express();
app.use(cors());
app.use(express.json());

// routes
app.use("/auth", router);

// Create HTTP server
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected");

    await sequelize.sync({ force: false });
    console.log("✅ Tables synced");

    // Initialize WebSocket
    initializeWebSocket(server);

    // Start server
    server.listen(PORT, () => {
      console.log(`🚀 Server running on PORT ${PORT}`);
    });

  } catch (error) {
    console.error("❌ Server error:", error);
    process.exit(1);
  }
}

startServer();
