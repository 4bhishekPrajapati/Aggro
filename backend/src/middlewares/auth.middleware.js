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

export { requireAuth }
