import { Router } from "express"
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware.js"
import { createPost, listPosts, updatePost, deletePost, setPostDone } from "../controllers/post.controller.js"

const router = Router()

router.post("/", requireAuth, requireAdmin, createPost)
router.get("/", requireAuth, listPosts)
router.patch("/:id/done", requireAuth, setPostDone)
router.patch("/:id", requireAuth, requireAdmin, updatePost)
router.delete("/:id", requireAuth, requireAdmin, deletePost)

export default router
