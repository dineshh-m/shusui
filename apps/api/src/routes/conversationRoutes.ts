import { Router } from "express";
import * as conversationController from "../controllers/conversationController";
import { validate } from "../middleware/validate";
import { createConversationSchema } from "../schemas/conversationSchemas";

const router = Router();

router.post(
  "/",
  validate({ body: createConversationSchema }),
  conversationController.createConversation,
);

router.get("/", conversationController.getConversations);

export default router;
