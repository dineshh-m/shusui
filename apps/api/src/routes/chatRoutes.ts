import { Router } from "express";
import * as chatController from "../controllers/chatController";

const router = Router();

// Define your app routes here
router.post("/chat", chatController.chat);

export default router;
