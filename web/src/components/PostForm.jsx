import { useState } from "react"
import { api } from "../api.js"

// ISO date -> value for <input type="datetime-local"> in local time
function toInputValue(iso) {
    const d = iso ? new Date(iso) : new Date(Date.now() + 24 * 60 * 60 * 1000)
    const pad = (n) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function PostForm({ post, onClose, onSaved }) {
    const [form, setForm] = useState({
        type: post?.type || "assignment",
        title: post?.title || "",
        subject: post?.subject || "",
        description: post?.description || "",
        dueDate: toInputValue(post?.dueDate)
    })
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

    async function submit(e) {
        e.preventDefault()
        if (!form.dueDate) {
            setError("Pick a due date")
            return
        }
        try {
            setBusy(true)
            setError("")
            const body = {
                type: form.type,
                title: form.title,
                subject: form.subject,
                description: form.description,
                dueDate: new Date(form.dueDate).toISOString()
            }
            const data = post
                ? await api(`/posts/${post._id}`, { method: "PATCH", body })
                : await api("/posts", { method: "POST", body })
            onSaved(data.post)
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <h3>{post ? "Edit task" : "Add task"}</h3>
                <form onSubmit={submit}>
                    <label className="field">
                        <span>Type</span>
                        <select value={form.type} onChange={set("type")}>
                            <option value="assignment">Assignment</option>
                            <option value="lab">Lab submission</option>
                        </select>
                    </label>
                    <label className="field">
                        <span>Title</span>
                        <input value={form.title} onChange={set("title")} placeholder="e.g. Unit 3 Assignment" required />
                    </label>
                    <label className="field">
                        <span>Subject (optional)</span>
                        <input value={form.subject} onChange={set("subject")} placeholder="e.g. DBMS" />
                    </label>
                    <label className="field">
                        <span>Due date & time</span>
                        <input type="datetime-local" value={form.dueDate} onChange={set("dueDate")} required />
                    </label>
                    <label className="field">
                        <span>Description (optional)</span>
                        <textarea rows="3" value={form.description} onChange={set("description")} placeholder="Details for the class..." />
                    </label>
                    {error && <p className="error">{error}</p>}
                    <div className="modal-actions">
                        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={busy}>
                            {busy ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
