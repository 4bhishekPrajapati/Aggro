import mongoose from "mongoose"

const postSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["assignment", "lab"],
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        subject: {
            type: String,
            trim: true,
            default: ""
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        dueDate: {
            type: Date,
            required: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
)

postSchema.index({ dueDate: 1 })

export const Post = mongoose.model("Post", postSchema)
