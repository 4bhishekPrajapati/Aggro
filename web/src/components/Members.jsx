import { useEffect, useState } from "react"
import { api } from "../api.js"

export default function Members({ user }) {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [busyId, setBusyId] = useState(null)

    useEffect(() => {
        api("/users")
            .then((data) => setUsers(data.users))
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false))
    }, [])

    async function toggleRole(member) {
        const role = member.role === "admin" ? "member" : "admin"
        const action = role === "admin" ? "Make admin" : "Remove admin"
        if (!window.confirm(`${action}: ${member.name || member.email}?`)) return

        setBusyId(member._id)
        setError("")
        try {
            const data = await api(`/users/${member._id}/role`, { method: "PATCH", body: { role } })
            setUsers((list) => list.map((u) => (u._id === data.user._id ? data.user : u)))
        } catch (e) {
            setError(e.message)
        } finally {
            setBusyId(null)
        }
    }

    return (
        <section>
            <p className="muted small member-hint">Admins can add deadlines and delete chat messages.</p>

            {error && <p className="error">{error}</p>}

            {loading ? (
                <p className="empty">Loading...</p>
            ) : users.length === 0 ? (
                <p className="empty">No users yet.</p>
            ) : (
                <ul className="task-list">
                    {users.map((member) => (
                        <li key={member._id} className="card member-row">
                            <div className="member-info">
                                <h3>{member.name}</h3>
                                <span className="subject">{member.email}</span>
                            </div>
                            <div className="member-actions">
                                <span className={`badge ${member.role === "admin" ? "badge-admin" : "badge-member"}`}>
                                    {member.role === "admin" ? "Admin" : "Student"}
                                </span>
                                {member._id === user._id ? (
                                    <span className="muted small">You</span>
                                ) : member.permanentAdmin && member.role === "admin" ? (
                                    <span className="muted small">Permanent admin</span>
                                ) : (
                                    <button
                                        className="link"
                                        disabled={busyId === member._id}
                                        onClick={() => toggleRole(member)}
                                    >
                                        {member.role === "admin" ? "Make student" : "Make admin"}
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
