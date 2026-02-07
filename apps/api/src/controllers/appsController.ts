import { Request, Response } from "express";
import { App } from "@shusui/shared-types";
import { appsList } from "../lib/constants";

export function getApps(req: Request, res: Response) {

  return res.json(appsList);
}
