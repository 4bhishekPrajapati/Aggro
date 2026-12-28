import { useEffect, useMemo, useState } from "react"
import { api } from "../api.js"
import PostForm from "./PostForm.jsx"

const FILTERS = [
    { key: "all", label: "All" },
    { key: "assignment", label: "Assignments" },
    { key: "lab", label: "Labs" }
]

function formatDue(iso) {
    return new Date(iso).toLocaleString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit"
    })
}

function dueStatus(iso) {
    const diff = new Date(iso).getTime() - Date.now()
    if (diff < 0) return { label: "Overdue", cls: "chip-overdue" }
    if (diff < 48 * 60 * 60 * 1000) return { label: "Due soon", cls: "chip-soon" }
    return { label: "Upcoming", cls: "chip-ok" }
}

export default function Deadlines({ user }) {
    const [posts, setPosts] = useState([])
    const [filter, setFilter] = useState("all")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [formOpen, setFormOpen] = useState(false)
    const [editingPost, setEditingPost] = useState(null)
    const isAdmin = user.role === "admin"

    useEffect(() => {
        api("/posts")
            .then((data) => setPosts(data.posts))
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false))
    }, [])

    const visible = useMemo(
        () => (filter === "all" ? posts : posts.filter((p) => p.type === filter)),
        [posts, filter]
    )

    function openNew() {
        setEditingPost(null)
        setFormOpen(true)
    }

    function openEdit(post) {
        setEditingPost(post)
        setFormOpen(true)
    }

    async function remove(post) {
        if (!window.confirm(`Delete "${post.title}"?`)) return
        try {
            await api(`/posts/${post._id}`, { method: "DELETE" })
            setPosts((list) => list.filter((p) => p._id !== post._id))
        } catch (e) {
            setError(e.message)
        }
    }

    async function toggleDone(post) {
        const done = !post.completed
        setError("")
        setPosts((list) => list.map((p) => (p._id === post._id ? { ...p, completed: done } : p)))
        try {
            const data = await api(`/posts/${post._id}/done`, { method: "PATCH", body: { done } })
            setPosts((list) => list.map((p) => (p._id === post._id ? { ...p, completed: data.post.completed } : p)))
        } catch (e) {
            setPosts((list) => list.map((p) => (p._id === post._id ? { ...p, completed: post.completed } : p)))
            setError(e.message)
        }
    }

    function handleSaved(saved) {
        setPosts((list) => {
            const exists = list.some((p) => p._id === saved._id)
            const next = exists ? list.map((p) => (p._id === saved._id ? saved : p)) : [...list, saved]
            return next.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        })
        setFormOpen(false)
        setEditingPost(null)
    }

    return (
        <section>
            <div className="toolbar">
                <div className="filters">
                    {FILTERS.map((f) => (
                        <button
                            key={f.key}
                            className={`pill ${filter === f.key ? "pill-active" : ""}`}
                            onClick={() => setFilter(f.key)}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                {isAdmin && (
                    <button className="btn btn-primary" onClick={openNew}>+ Add task</button>
                )}
            </div>

            {error && <p className="error">{error}</p>}

            {loading ? (
                <p className="empty">Loading...</p>
            ) : visible.length === 0 ? (
                <p className="empty">
                    {filter === "all" ? "No tasks yet." : "Nothing here yet."}
                </p>
            ) : (
                <ul className="task-list">
                    {visible.map((post) => {
                        const status = dueStatus(post.dueDate)
                        return (
                            <li key={post._id} className="card task">
                                <div className="task-top">
                                    <div className="task-tags">
                                        <span className={`badge ${post.type === "lab" ? "badge-lab" : "badge-assignment"}`}>
                                            {post.type === "lab" ? "Lab" : "Assignment"}
                                        </span>
                                        {post.subject && <span className="subject">{post.subject}</span>}
                                    </div>
                                    {isAdmin && (
                                        <div className="task-actions">
                                            <button className="link" onClick={() => openEdit(post)}>Edit</button>
                                            <button className="link danger" onClick={() => remove(post)}>Delete</button>
                                        </div>
                                    )}
                                </div>
                                <div className="task-title">
                                    <label
                                        className="done-check"
                                        title={post.completed ? "Mark as not done" : "Mark as done"}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={!!post.completed}
                                            onChange={() => toggleDone(post)}
                                            aria-label={post.completed ? `Mark ${post.title} as not done` : `Mark ${post.title} as done`}
                                        />
                                    </label>
                                    <h3 className={post.completed ? "task-done" : ""}>{post.title}</h3>
                                </div>
                                {post.description && <p className="desc">{post.description}</p>}
                                <div className="due">
                                    <span>Due: {formatDue(post.dueDate)}</span>
                                    <span className={`chip ${status.cls}`}>{status.label}</span>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}

            {formOpen && (
                <PostForm
                    post={editingPost}
                    onClose={() => {
                        setFormOpen(false)
                        setEditingPost(null)
                    }}
                    onSaved={handleSaved}
                />
            )}
        </section>
    )
}
