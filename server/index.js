
import app from "./app.js";
import { connect, disconnect } from "./db.js";

// connect to the database
await connect();

// use Render's assigned port or 3001 locally
const PORT = Number(process.env.PORT || 3001);

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(async () => {
    await disconnect();
    process.exit(1);
  });
});

process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception:", err);
  await disconnect();
  process.exit(1);
});

process.on("SIGTERM", async () => {
  console.log("Shutting down server...");
  server.close(async () => {
    await disconnect();
    process.exit(0);
  });
});
