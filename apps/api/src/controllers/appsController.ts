import { Request, Response } from "express";
import { App } from "@shusui/shared-types";
import { appsList } from "../lib/constants";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

export async function getApps(req: Request, res: Response) {
  const accounts = await auth.api.listUserAccounts({
    headers: fromNodeHeaders(req.headers),
  });

  const connectedApps = accounts.map((account) => account.providerId);

  const appsWithStatus: App[] = appsList.map((app) => ({
    ...app,
    installed: connectedApps.includes(app.providerId),
  }));

  return res.json(appsWithStatus);
}
