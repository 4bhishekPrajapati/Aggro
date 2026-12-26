import mongoose from "mongoose"

// Links a person to a channel.
// Admin  -> user (ObjectId) + role "admin"
// Student -> deviceId (string) + role "member"
const membershipSchema = new mongoose.Schema(
    {
        channel: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Channel",
            required: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        deviceId: {
            type: String
        },
        role: {
            type: String,
            enum: ["admin", "member"],
            required: true
        }
    },
    { timestamps: true }
)

membershipSchema.pre("validate", function () {
    const hasUser = !!this.user
    const hasDevice = !!this.deviceId
    if (hasUser === hasDevice) {
        this.invalidate("user", "Membership needs exactly one of user or deviceId")
    }
    if (hasUser && this.role !== "admin") {
        this.invalidate("role", "A user membership must have role admin")
    }
    if (hasDevice && this.role !== "member") {
        this.invalidate("role", "A device membership must have role member")
    }
})

// One membership per admin per channel
membershipSchema.index(
    { channel: 1, user: 1 },
    { unique: true, partialFilterExpression: { user: { $exists: true } } }
)

// One membership per student device per channel
membershipSchema.index(
    { channel: 1, deviceId: 1 },
    { unique: true, partialFilterExpression: { deviceId: { $exists: true } } }
)

export const Membership = mongoose.model("Membership", membershipSchema)
