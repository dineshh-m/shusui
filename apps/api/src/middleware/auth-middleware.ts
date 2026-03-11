import type { Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth";
import { RequestWithUser } from "../types/express-types";

// Middleware to protect API routes
export async function authMiddleware(
  request: Request,
  response: Response,
  next: Function,
) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) {
    response.status(401).json({ error: "Unauthorized" });
  }

  request.user = session?.user;
  next();
}
