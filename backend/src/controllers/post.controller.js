import { Post } from "../models/post.models.js"
import { ApiError } from "../utils/ApiError.js"

const TYPES = ["assignment", "lab"]

const parseDueDate = (value) => {
    const date = new Date(value)
    if (!value || Number.isNaN(date.getTime())) {
        throw new ApiError(400, "A valid dueDate is required")
    }
    return date
}

// POST /api/v1/posts  { type, title, subject?, description?, dueDate }  (admin)
const createPost = async (req, res) => {
    const { type, title, subject, description, dueDate } = req.body || {}

    if (!TYPES.includes(type)) throw new ApiError(400, "type must be 'assignment' or 'lab'")
    if (!title?.trim()) throw new ApiError(400, "Title is required")

    const post = await Post.create({
        type,
        title: title.trim(),
        subject: subject?.trim() || "",
        description: description?.trim() || "",
        dueDate: parseDueDate(dueDate),
        createdBy: req.user._id
    })

    res.status(201).json({ success: true, data: { post } })
}

// GET /api/v1/posts?type=assignment|lab  (any logged-in user) — the deadline feed
const listPosts = async (req, res) => {
    const filter = {}
    if (req.query.type) {
        if (!TYPES.includes(req.query.type)) throw new ApiError(400, "type must be 'assignment' or 'lab'")
        filter.type = req.query.type
    }

    const posts = await Post.find(filter).sort({ dueDate: 1 })
    res.json({ success: true, data: { posts } })
}

// PATCH /api/v1/posts/:id  (admin) — any subset of fields
const updatePost = async (req, res) => {
    const post = await Post.findById(req.params.id)
    if (!post) throw new ApiError(404, "Post not found")

    const { type, title, subject, description, dueDate } = req.body || {}

    if (type !== undefined) {
        if (!TYPES.includes(type)) throw new ApiError(400, "type must be 'assignment' or 'lab'")
        post.type = type
    }
    if (title !== undefined) {
        if (!title?.trim()) throw new ApiError(400, "Title cannot be empty")
        post.title = title.trim()
    }
    if (subject !== undefined) post.subject = subject?.trim() || ""
    if (description !== undefined) post.description = description?.trim() || ""
    if (dueDate !== undefined) post.dueDate = parseDueDate(dueDate)

    await post.save()
    res.json({ success: true, data: { post } })
}

// DELETE /api/v1/posts/:id  (admin)
const deletePost = async (req, res) => {
    const post = await Post.findByIdAndDelete(req.params.id)
    if (!post) throw new ApiError(404, "Post not found")

    res.json({ success: true, data: { deletedId: post._id } })
}

export { createPost, listPosts, updatePost, deletePost }
