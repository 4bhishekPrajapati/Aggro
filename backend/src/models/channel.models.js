import mongoose from "mongoose"

const channelSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        subject: {
            type: String,
            trim: true,
            default: ""
        },
        // 6-char join code, e.g. ASDF31
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
)

export const Channel = mongoose.model("Channel", channelSchema)
