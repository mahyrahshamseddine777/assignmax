
import express from "express";
import assignRouter from "./routes/assignRouter.js";
import authRouter from "./routes/authRouter.js";
import folderRouter from "./routes/folderRouter.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";
import { config } from "dotenv";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";

config();

const app = express();

app.use(express.json());
app.use(cookieParser());

// API routes
app.use("/api", authRouter);
app.use("/api", assignRouter);
app.use("/api", folderRouter);

// serve the React frontend
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientPath = path.join(__dirname, "../client/dist");

app.use(express.static(clientPath));

// allow React Router to handle frontend pages
app.get(/^(?!\/api(?:\/|$)).*/, (req, res, next) => {
    res.sendFile(path.join(clientPath, "index.html"), (err) => {
        if (err) next(err);
    });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
