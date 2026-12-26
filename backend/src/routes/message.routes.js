import { Router } from "express"
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware.js"
import { listMessages, sendMessage, deleteMessage } from "../controllers/message.controller.js"

const router = Router()

router.get("/", requireAuth, listMessages)
router.post("/", requireAuth, sendMessage)
router.delete("/:id", requireAuth, requireAdmin, deleteMessage)

export default router
