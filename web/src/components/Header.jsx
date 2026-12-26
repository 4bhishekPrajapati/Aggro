export default function Header({ user, onLogout }) {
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
                <button className="btn btn-ghost" onClick={onLogout}>Logout</button>
            </div>
        </header>
    )
}
