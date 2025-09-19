const express = require("express");
const next = require("next");
const path = require("path");

// Load environment variables
require('dotenv').config();

const dev = process.env.NODE_ENV !== "production";
console.log("🔧 Environment:", {
  NODE_ENV: process.env.NODE_ENV,
  dev: dev,
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL
});

const app = next({ dev });
const handle = app.getRequestHandler();
const port = 4300;

app.prepare().then(() => {
  const server = express();

  // Test API Route
  server.get("/ping", (req, res) => {
    res.send("Server is working 🚀");
  });

  // ✅ Serve uploads folder statically
  server.use("/uploads", express.static("uploads"));

  // Handle all other Next.js routes
  server.all("*", (req, res) => {
    return handle(req, res);
  });

  server.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
