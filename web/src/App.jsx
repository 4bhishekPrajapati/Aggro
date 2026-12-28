import { useEffect, useState } from "react"
import { api, getToken, setToken } from "./api.js"
import AuthScreen from "./components/AuthScreen.jsx"
import Header from "./components/Header.jsx"
import Deadlines from "./components/Deadlines.jsx"
import Chat from "./components/Chat.jsx"
import Members from "./components/Members.jsx"

export default function App() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(!!getToken())
    const [tab, setTab] = useState("deadlines")
    const [theme, setTheme] = useState(() => localStorage.getItem("aggro_theme") || "light")

    useEffect(() => {
        document.documentElement.dataset.theme = user ? theme : "light"
        localStorage.setItem("aggro_theme", theme)
    }, [theme, user])

    useEffect(() => {
        if (!getToken()) return
        api("/users/me")
            .then((data) => setUser(data.user))
            .catch(() => setToken(null))
            .finally(() => setLoading(false))
    }, [])

    function toggleTheme() {
        setTheme((t) => (t === "dark" ? "light" : "dark"))
    }

    function handleAuth(data) {
        setToken(data.token)
        setUser(data.user)
    }

    function logout() {
        setToken(null)
        setUser(null)
        setTab("deadlines")
    }

    if (loading) return <div className="center muted">Loading...</div>
    if (!user) return <AuthScreen onAuth={handleAuth} />

    return (
        <div className="app">
            <Header user={user} onLogout={logout} theme={theme} onToggleTheme={toggleTheme} />
            <nav className="tabs">
                <button className={tab === "deadlines" ? "tab active" : "tab"} onClick={() => setTab("deadlines")}>
                    Deadlines
                </button>
                <button className={tab === "chat" ? "tab active" : "tab"} onClick={() => setTab("chat")}>
                    Class chat
                </button>
                {user.role === "admin" && (
                    <button className={tab === "members" ? "tab active" : "tab"} onClick={() => setTab("members")}>
                        Members
                    </button>
                )}
            </nav>
            <main>
                {tab === "deadlines" ? (
                    <Deadlines user={user} />
                ) : tab === "chat" ? (
                    <Chat user={user} />
                ) : user.role === "admin" ? (
                    <Members user={user} />
                ) : (
                    <Deadlines user={user} />
                )}
            </main>
        </div>
    )
}
