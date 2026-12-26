import jwt from "jsonwebtoken"
import { User } from "../models/user.models.js"
import { ApiError } from "../utils/ApiError.js"

// Checks "Authorization: Bearer <jwt>" and puts the user on req.user
const requireAuth = async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || "").split(" ")
    if (scheme !== "Bearer" || !token) {
        throw new ApiError(401, "Missing or invalid Authorization header")
    }

    let payload
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
        throw new ApiError(401, "Invalid or expired token")
    }

    const user = await User.findById(payload.userId)
    if (!user) throw new ApiError(401, "User no longer exists")

    req.user = user
    next()
}

// Same as requireAuth, but never fails: if no valid token, req.user stays undefined
const optionalAuth = async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || "").split(" ")
    if (scheme === "Bearer" && token) {
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET)
            const user = await User.findById(payload.userId)
            if (user) req.user = user
        } catch {
            // ignore bad/expired token, treat as guest
        }
    }
    next()
}

// Use after requireAuth: blocks everyone whose role is not "admin"
const requireAdmin = (req, res, next) => {
    if (!req.user) throw new ApiError(401, "Login required")
    if (req.user.role !== "admin") throw new ApiError(403, "Admin only")
    next()
}

export { requireAuth, requireAdmin, optionalAuth }
