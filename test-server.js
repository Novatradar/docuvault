
const http = require("http");
const fs = require("fs");
const path = require("path");
const FormData = require("node:process"); // dummy check

// Start server in background
const { spawn } = require("child_process");
const server = spawn("node", ["server/server.js"]);

server.stdout.on("data", (data) => {
  console.log("[SERVER]", data.toString().trim());
});

server.stderr.on("data", (data) => {
  console.error("[SERVER ERR]", data.toString().trim());
});

setTimeout(async () => {
  try {
    const res = await fetch("http://localhost:4000/api/health");
    const json = await res.json();
    console.log("Health check response:", json);

    // Test stats
    const statsRes = await fetch("http://localhost:4000/api/stats");
    const stats = await statsRes.json();
    console.log("Stats check response:", stats);

    server.kill();
    process.exit(0);
  } catch (err) {
    console.error("Test failed:", err);
    server.kill();
    process.exit(1);
  }
}, 1500);
