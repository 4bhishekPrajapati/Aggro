import mongoose from "mongoose"
import { Message } from "../models/message.models.js"
import { ApiError } from "../utils/ApiError.js"

// GET /api/v1/messages            -> last 100 messages, oldest first
// GET /api/v1/messages?after=<id> -> only messages newer than <id> (for polling)
const listMessages = async (req, res) => {
    const { after } = req.query

    if (after) {
        if (!mongoose.isValidObjectId(after)) throw new ApiError(400, "Invalid after id")
        const messages = await Message.find({ _id: { $gt: after } })
            .sort({ _id: 1 })
            .populate("sender", "name role")
        return res.json({ success: true, data: { messages } })
    }

    const messages = await Message.find()
        .sort({ _id: -1 })
        .limit(100)
        .populate("sender", "name role")

    res.json({ success: true, data: { messages: messages.reverse() } })
}

// POST /api/v1/messages  { text }  (any logged-in user)
const sendMessage = async (req, res) => {
    const { text } = req.body || {}
    if (!text?.trim()) throw new ApiError(400, "Message text is required")
    if (text.trim().length > 1000) throw new ApiError(400, "Message is too long (max 1000 characters)")

    const message = await Message.create({ sender: req.user._id, text: text.trim() })
    await message.populate("sender", "name role")

    res.status(201).json({ success: true, data: { message } })
}

// DELETE /api/v1/messages/:id  (admin)
const deleteMessage = async (req, res) => {
    const message = await Message.findByIdAndDelete(req.params.id)
    if (!message) throw new ApiError(404, "Message not found")

    res.json({ success: true, data: { deletedId: message._id } })
}

export { listMessages, sendMessage, deleteMessage }
