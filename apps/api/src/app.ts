import express from "express";
import cors from "cors";
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";
import { authMiddleware } from "./middleware/auth-middleware";
import appsRouter from "./routes/appsRoutes";

const app = express();

app.use("/static", express.static("static"));

// Enable CORS for requests from the frontend
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

// Better Auth route handler
app.all("/api/auth/{*any}", toNodeHandler(auth));

// Add Middleware to protect API routes
app.use(authMiddleware);

app.use("/api", appsRouter);

export default app;
