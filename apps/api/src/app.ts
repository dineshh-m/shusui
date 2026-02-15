import express from "express";
import cors from "cors";
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";
import { authMiddleware } from "./middleware/auth-middleware";
import { chatRouter, appsRouter } from "./routes";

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

// Use JSON body parser for incoming requests
// Note: add this only after better-auth route handler to avoid parsing issues with auth routes
app.use(express.json());

// Add Middleware to protect API routes
app.use(authMiddleware);

app.use("/api", appsRouter);
app.use("/api", chatRouter);

export default app;
