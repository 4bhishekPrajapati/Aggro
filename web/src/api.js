const TOKEN_KEY = "aggro_token"
const API_BASE = import.meta.env.VITE_API_URL || ""

export const getToken = () => localStorage.getItem(TOKEN_KEY)

export const setToken = (token) => {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
}

// Small fetch wrapper: adds the Bearer token, parses JSON, throws readable errors
export async function api(path, { method = "GET", body, auth = true } = {}) {
    const headers = { "Content-Type": "application/json" }
    const token = getToken()
    if (auth && token) headers.Authorization = `Bearer ${token}`

    const res = await fetch(`${API_BASE}/api/v1${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        const err = new Error(data.message || "Something went wrong")
        err.status = res.status
        throw err
    }
    return data.data
}
