import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { OAuth2Client } from "google-auth-library"
import { User } from "../models/user.models.js"
import { ApiError } from "../utils/ApiError.js"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// ADMIN_EMAILS in .env: "admin1@gmail.com,admin2@gmail.com"
const roleFor = (email) => {
    const admins = (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    return admins.includes(email) ? "admin" : "member"
}

// Keep the stored role in sync with ADMIN_EMAILS
const syncRole = async (user) => {
    const role = roleFor(user.email)
    if (user.role !== role) {
        user.role = role
        await user.save()
    }
}

const signToken = (user) =>
    jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    })

const sendAuth = (res, status, user) => {
    res.status(status).json({
        success: true,
        data: { user: user.toJSON(), token: signToken(user) }
    })
}

// POST /api/v1/users/register  { name, email, password }
const register = async (req, res) => {
    const { name, email, password } = req.body || {}

    if (!name?.trim() || !email?.trim() || !password) {
        throw new ApiError(400, "Name, email and password are required")
    }
    const normalizedEmail = email.trim().toLowerCase()
    if (!EMAIL_RE.test(normalizedEmail)) throw new ApiError(400, "Invalid email")
    if (password.length < 6) throw new ApiError(400, "Password must be at least 6 characters")

    const exists = await User.findOne({ email: normalizedEmail })
    if (exists) throw new ApiError(409, "Email is already registered")

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: roleFor(normalizedEmail)
    })

    sendAuth(res, 201, user)
}

// POST /api/v1/users/login  { email, password }
const login = async (req, res) => {
    const { email, password } = req.body || {}
    if (!email?.trim() || !password) throw new ApiError(400, "Email and password are required")

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash")
    if (!user) throw new ApiError(401, "Invalid email or password")
    if (!user.passwordHash) throw new ApiError(401, "This account uses Google login")

    const match = await bcrypt.compare(password, user.passwordHash)
    if (!match) throw new ApiError(401, "Invalid email or password")

    await syncRole(user)
    sendAuth(res, 200, user)
}

// POST /api/v1/users/google  { credential }  (Google ID token from the browser)
const googleLogin = async (req, res) => {
    const { credential } = req.body || {}
    if (!credential) throw new ApiError(400, "Google credential is required")

    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
    let payload
    try {
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        })
        payload = ticket.getPayload()
    } catch {
        throw new ApiError(401, "Invalid Google token")
    }

    if (!payload?.email || !payload.email_verified) {
        throw new ApiError(401, "Google email is not verified")
    }

    const email = payload.email.toLowerCase()
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] })

    if (user) {
        // First Google sign-in for an existing email/password account: link it
        if (!user.googleId) {
            user.googleId = payload.sub
            await user.save()
        }
        await syncRole(user)
    } else {
        user = await User.create({
            name: payload.name || email.split("@")[0],
            email,
            googleId: payload.sub,
            role: roleFor(email)
        })
    }

    sendAuth(res, 200, user)
}

// GET /api/v1/users/me  (requires Bearer token)
const me = async (req, res) => {
    res.json({ success: true, data: { user: req.user.toJSON() } })
}

export { register, login, googleLogin, me }
