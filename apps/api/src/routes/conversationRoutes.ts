import { Router } from "express";
import { createConversation } from "../controllers/conversationController";

const router = Router();

router.post("/conversation", createConversation);

export default router;
