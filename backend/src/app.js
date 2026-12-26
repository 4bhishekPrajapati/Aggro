import express from "express"
import cors from "cors"
import userRouter from "./routes/user.routes.js"
import postRouter from "./routes/post.routes.js"
import messageRouter from "./routes/message.routes.js"

const app = express()

// CORS: only needed by the browser (web app), Android ignores it
app.use(cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : "*"
}))

// Parse JSON / form bodies into req.body
app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))

// Health check (keep-alive / uptime pings; no auth, no DB)
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

// Routes
app.use("/api/v1/users", userRouter)
app.use("/api/v1/posts", postRouter)
app.use("/api/v1/messages", messageRouter)

// 404 for unknown routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
})

// Central error handler (any error passed to next(err) or thrown in async routes)
app.use((err, req, res, next) => {
    let statusCode = err.statusCode || 500
    let message = err.message || "Internal server error"

    if (err.name === "ValidationError") {
        statusCode = 400
        message = Object.values(err.errors).map((e) => e.message).join(", ")
    }
    if (err.name === "CastError") {
        statusCode = 400
        message = `Invalid ${err.path === "_id" ? "id" : err.path}`
    }
    if (err.code === 11000) {
        statusCode = 409
        message = `Duplicate value for: ${Object.keys(err.keyValue || {}).join(", ")}`
    }

    if (statusCode >= 500) console.error(err)
    res.status(statusCode).json({ success: false, message })
})

export { app }
