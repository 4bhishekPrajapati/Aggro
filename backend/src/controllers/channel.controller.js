import crypto from "node:crypto"
import { Channel } from "../models/channel.models.js"
import { Membership } from "../models/membership.models.js"
import { User } from "../models/user.models.js"
import { ApiError } from "../utils/ApiError.js"

// No 0/O, 1/I to avoid confusion when reading the code aloud
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const CODE_LENGTH = 6

const generateCode = () =>
    Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)]).join("")

// POST /api/v1/channels  { name, subject }  (admin only)
const createChannel = async (req, res) => {
    const { name, subject } = req.body || {}
    if (!name?.trim()) throw new ApiError(400, "Channel name is required")

    let channel
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            channel = await Channel.create({
                name: name.trim(),
                subject: subject?.trim() || "",
                code: generateCode(),
                createdBy: req.user._id
            })
            break
        } catch (err) {
            // Rare code collision -> try another code
            if (err.code === 11000 && attempt < 4) continue
            throw err
        }
    }

    await Membership.create({ channel: channel._id, user: req.user._id, role: "admin" })

    res.status(201).json({ success: true, data: { channel } })
}

// POST /api/v1/channels/join  { code, deviceId }  (student, no login)
const joinChannel = async (req, res) => {
    const { code, deviceId } = req.body || {}
    if (!code?.trim()) throw new ApiError(400, "Channel code is required")
    if (typeof deviceId !== "string" || deviceId.trim().length < 8) {
        throw new ApiError(400, "A valid deviceId is required")
    }

    const channel = await Channel.findOne({ code: code.trim().toUpperCase() })
    if (!channel) throw new ApiError(404, "Invalid channel code")

    try {
        await Membership.updateOne(
            { channel: channel._id, deviceId: deviceId.trim() },
            { $setOnInsert: { role: "member" } },
            { upsert: true }
        )
    } catch (err) {
        // Already joined (duplicate key) -> fine, just return the channel
        if (err.code !== 11000) throw err
    }

    res.status(200).json({ success: true, data: { channel } })
}

// GET /api/v1/channels?deviceId=...  (student)  or with Bearer token (admin)
const listMyChannels = async (req, res) => {
    let memberships

    if (req.user) {
        memberships = await Membership.find({ user: req.user._id }).populate("channel")
    } else {
        const { deviceId } = req.query
        if (typeof deviceId !== "string" || deviceId.trim().length < 8) {
            throw new ApiError(400, "Send Authorization token or deviceId")
        }
        memberships = await Membership.find({ deviceId: deviceId.trim() }).populate("channel")
    }

    const channels = memberships
        .filter((m) => m.channel)
        .map((m) => ({ ...m.channel.toJSON(), role: m.role }))

    res.json({ success: true, data: { channels } })
}

// POST /api/v1/channels/:channelId/admins  { email }  (channel admin only)
const addCoAdmin = async (req, res) => {
    const { email } = req.body || {}
    if (!email?.trim()) throw new ApiError(400, "Email is required")

    const channel = await Channel.findById(req.params.channelId)
    if (!channel) throw new ApiError(404, "Channel not found")

    const isAdmin = await Membership.exists({ channel: channel._id, user: req.user._id, role: "admin" })
    if (!isAdmin) throw new ApiError(403, "Only channel admins can add another admin")

    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user) throw new ApiError(404, "No registered user with that email")

    const existing = await Membership.findOne({ channel: channel._id, user: user._id })
    if (existing) {
        if (existing.role !== "admin") {
            existing.role = "admin"
            await existing.save()
        }
        return res.json({ success: true, data: { message: "User is already an admin", user: user.toJSON() } })
    }

    await Membership.create({ channel: channel._id, user: user._id, role: "admin" })
    res.status(201).json({ success: true, data: { message: "User added as admin", user: user.toJSON() } })
}

export { createChannel, joinChannel, listMyChannels, addCoAdmin }
