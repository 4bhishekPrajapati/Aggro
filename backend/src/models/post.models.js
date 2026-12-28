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
        },
        // Users who marked this task as done
        completedBy: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ]
    },
    { timestamps: true }
)

postSchema.index({ dueDate: 1 })

// Never expose the full completedBy list; controllers add per-user `completed`
postSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.completedBy
        delete ret.__v
        return ret
    }
})

export const Post = mongoose.model("Post", postSchema)
