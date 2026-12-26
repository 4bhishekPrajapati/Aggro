import { useEffect, useRef, useState } from "react"
import { api } from "../api.js"

function timeOf(iso) {
    return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
}

export default function Chat({ user }) {
    const [messages, setMessages] = useState([])
    const [text, setText] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)
    const lastIdRef = useRef(null)
    const bottomRef = useRef(null)

    function append(list) {
        if (!list.length) return
        lastIdRef.current = list[list.length - 1]._id
        setMessages((old) => {
            const seen = new Set(old.map((m) => m._id))
            const fresh = list.filter((m) => !seen.has(m._id))
            return fresh.length ? [...old, ...fresh] : old
        })
    }

    async function loadNew() {
        const query = lastIdRef.current ? `?after=${lastIdRef.current}` : ""
        const data = await api(`/messages${query}`)
        append(data.messages)
    }

    // Initial load + poll for new messages every 3 seconds
    useEffect(() => {
        loadNew()
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false))
        const timer = setInterval(() => {
            loadNew().catch(() => {})
        }, 3000)
        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages.length])

    async function send(e) {
        e.preventDefault()
        const value = text.trim()
        if (!value) return
        setText("")
        setError("")
        try {
            const data = await api("/messages", { method: "POST", body: { text: value } })
            append([data.message])
        } catch (err) {
            setError(err.message)
            setText(value)
        }
    }

    async function remove(id) {
        if (!window.confirm("Delete this message?")) return
        try {
            await api(`/messages/${id}`, { method: "DELETE" })
            setMessages((old) => old.filter((m) => m._id !== id))
        } catch (err) {
            setError(err.message)
        }
    }

    const isAdmin = user.role === "admin"

    return (
        <section className="card chat">
            <div className="messages">
                {loading ? (
                    <p className="empty">Loading messages...</p>
                ) : messages.length === 0 ? (
                    <p className="empty">No messages yet. Say hi!</p>
                ) : (
                    messages.map((m) => {
                        const mine = m.sender._id === user._id
                        return (
                            <div key={m._id} className={`msg ${mine ? "mine" : ""}`}>
                                <div className="msg-meta">
                                    <span className="msg-name">{m.sender.name}</span>
                                    {m.sender.role === "admin" && <span className="badge badge-admin">Admin</span>}
                                    <span className="msg-time">{timeOf(m.createdAt)}</span>
                                    {isAdmin && (
                                        <button className="link danger" onClick={() => remove(m._id)}>Delete</button>
                                    )}
                                </div>
                                <div className="bubble">{m.text}</div>
                            </div>
                        )
                    })
                )}
                <div ref={bottomRef} />
            </div>

            {error && <p className="error">{error}</p>}

            <form className="chat-form" onSubmit={send}>
                <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message..."
                    maxLength={1000}
                />
                <button className="btn btn-primary" type="submit">Send</button>
            </form>
        </section>
    )
}
