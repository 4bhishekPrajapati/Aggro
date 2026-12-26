import dotenv from "dotenv"
import path from "node:path"
import { fileURLToPath } from "node:url"

// Load backend/.env no matter which folder the server is started from
const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, "../.env") })

// Imported after dotenv so they can read process.env at load time
const { default: connectDB } = await import("./db/index.js")
const { app } = await import("./app.js")

const PORT = process.env.PORT || 6000

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running at port: ${PORT}`)
        })
    })
    .catch((err) => {
        console.log("MONGO db connection failed !!!", err)
    })
