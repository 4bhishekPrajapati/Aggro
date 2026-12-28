import { useEffect, useRef, useState } from "react"

export default function Header({ user, onLogout, theme, onToggleTheme, onOpenMembers }) {
    const [open, setOpen] = useState(false)
    const [confirmLogout, setConfirmLogout] = useState(false)
    const wrapRef = useRef(null)

    useEffect(() => {
        if (!open) return
        const close = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener("mousedown", close)
        return () => document.removeEventListener("mousedown", close)
    }, [open])

    const initial = (user.name || "?").trim().charAt(0).toUpperCase()

    return (
        <header className="header">
            <div>
                <h1>Aggro</h1>
                <p className="muted small">Class deadlines & chat</p>
            </div>
            <div className="header-user">
                <div className="who">
                    <span className="name">{user.name}</span>
                    <span className={`badge ${user.role === "admin" ? "badge-admin" : "badge-member"}`}>
                        {user.role === "admin" ? "Admin" : "Student"}
                    </span>
                </div>
                <div className="profile-wrap" ref={wrapRef}>
                    <button
                        className="profile-btn"
                        onClick={() => setOpen((v) => !v)}
                        title="Profile"
                        aria-label="Profile menu"
                        aria-expanded={open}
                    >
                        {initial}
                    </button>
                    {open && (
                        <div className="profile-menu">
                            {user.role === "admin" && (
                                <button
                                    className="profile-item"
                                    onClick={() => {
                                        setOpen(false)
                                        onOpenMembers()
                                    }}
                                >
                                    Members
                                </button>
                            )}
                            <button
                                className="profile-item"
                                onClick={() => {
                                    setOpen(false)
                                    onToggleTheme()
                                }}
                            >
                                <span className="theme-dot" />
                                <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
                            </button>
                            <button
                                className="profile-item danger"
                                onClick={() => {
                                    setOpen(false)
                                    setConfirmLogout(true)
                                }}
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
            {confirmLogout && (
                <div className="modal-overlay" onClick={() => setConfirmLogout(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Log out?</h3>
                        <p className="muted">You'll need to log in again to see your tasks and chat.</p>
                        <div className="modal-actions">
                            <button className="btn btn-ghost" onClick={() => setConfirmLogout(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setConfirmLogout(false)
                                    onLogout()
                                }}
                            >
                                Log out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    )
}
