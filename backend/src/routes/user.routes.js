import { Router } from "express"
import { register, login, googleLogin, me, listUsers, updateUserRole } from "../controllers/user.controller.js"
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware.js"

const router = Router()

router.post("/register", register)
router.post("/login", login)
router.post("/google", googleLogin)
router.get("/me", requireAuth, me)
router.get("/", requireAuth, requireAdmin, listUsers)
router.patch("/:id/role", requireAuth, requireAdmin, updateUserRole)

export default router
