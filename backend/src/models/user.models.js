import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        // Set for email + password admins
        passwordHash: {
            type: String,
            select: false
        },
        // Set for Google admins
        googleId: {
            type: String,
            unique: true,
            sparse: true
        },
        // Set from ADMIN_EMAILS at signup; after that managed by admins in the app
        role: {
            type: String,
            enum: ["admin", "member"],
            default: "member"
        }
    },
    { timestamps: true }
)

// A user must have at least one way to log in
userSchema.pre("validate", function () {
    if (!this.passwordHash && !this.googleId) {
        this.invalidate("passwordHash", "Either password or googleId is required")
    }
})

// Never send passwordHash in API responses
userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.passwordHash
        delete ret.googleId
        delete ret.__v
        return ret
    }
})

export const User = mongoose.model("User", userSchema)
