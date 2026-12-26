import { useEffect, useRef, useState } from "react"
import { api } from "../api.js"

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

export default function AuthScreen({ onAuth }) {
    const [mode, setMode] = useState("login")
    const [form, setForm] = useState({ name: "", email: "", password: "" })
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const googleRef = useRef(null)

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

    async function submit(e) {
        e.preventDefault()
        try {
            setBusy(true)
            setError("")
            const body = mode === "register" ? form : { email: form.email, password: form.password }
            const data = await api(`/users/${mode}`, { method: "POST", body, auth: false })
            onAuth(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    // Show the Google button if VITE_GOOGLE_CLIENT_ID is set in web/.env
    useEffect(() => {
        if (!GOOGLE_CLIENT_ID) return
        let tries = 0
        const timer = setInterval(() => {
            if (window.google?.accounts?.id) {
                clearInterval(timer)
                window.google.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    callback: async (response) => {
                        try {
                            setBusy(true)
                            setError("")
                            const data = await api("/users/google", {
                                method: "POST",
                                body: { credential: response.credential },
                                auth: false
                            })
                            onAuth(data)
                        } catch (err) {
                            setError(err.message)
                        } finally {
                            setBusy(false)
                        }
                    }
                })
                window.google.accounts.id.renderButton(googleRef.current, {
                    theme: "outline",
                    size: "large",
                    width: 300
                })
            } else if (++tries > 40) {
                clearInterval(timer)
            }
        }, 250)
        return () => clearInterval(timer)
    }, [])

    return (
        <div className="center">
            <div className="card auth-card">
                <h1>Aggro</h1>
                <p className="muted">Class deadlines & chat</p>

                <div className="switch">
                    <button
                        type="button"
                        className={mode === "login" ? "active" : ""}
                        onClick={() => { setMode("login"); setError("") }}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        className={mode === "register" ? "active" : ""}
                        onClick={() => { setMode("register"); setError("") }}
                    >
                        Register
                    </button>
                </div>

                <form onSubmit={submit}>
                    {mode === "register" && (
                        <label className="field">
                            <span>Name</span>
                            <input value={form.name} onChange={set("name")} placeholder="Your name" required />
                        </label>
                    )}
                    <label className="field">
                        <span>Email</span>
                        <input type="email" value={form.email} onChange={set("email")} placeholder="you@gmail.com" required />
                    </label>
                    <label className="field">
                        <span>Password</span>
                        <input
                            type="password"
                            value={form.password}
                            onChange={set("password")}
                            placeholder="At least 6 characters"
                            minLength={6}
                            required
                        />
                    </label>
                    {error && <p className="error">{error}</p>}
                    <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
                        {busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
                    </button>
                </form>

                {GOOGLE_CLIENT_ID && (
                    <>
                        <div className="divider">or</div>
                        <div ref={googleRef} className="google-wrap" />
                    </>
                )}
            </div>
        </div>
    )
}
