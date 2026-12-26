import { Router } from "express"
import { requireAuth, optionalAuth } from "../middlewares/auth.middleware.js"
import { createChannel, joinChannel, listMyChannels, addCoAdmin } from "../controllers/channel.controller.js"

const router = Router()

router.post("/", requireAuth, createChannel)
router.post("/join", joinChannel)
router.get("/", optionalAuth, listMyChannels)
router.post("/:channelId/admins", requireAuth, addCoAdmin)

export default router
