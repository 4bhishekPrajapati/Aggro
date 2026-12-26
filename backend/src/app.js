import express from "express"
import cors from "cors"
import userRouter from "./routes/user.routes.js"

const app = express()

// CORS: only needed by the browser (web app), Android ignores it
app.use(cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : "*"
}))

// Parse JSON / form bodies into req.body
app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))

// Routes
app.use("/api/v1/users", userRouter)

// 404 for unknown routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
})

// Central error handler (any error passed to next(err) or thrown in async routes)
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error"
    })
})

export { app }
