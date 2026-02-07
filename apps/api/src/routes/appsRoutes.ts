import { Router } from "express";
import * as appsController from "../controllers/appsController";

const router = Router();

// Define your app routes here
router.get("/apps", appsController.getApps);

export default router;
