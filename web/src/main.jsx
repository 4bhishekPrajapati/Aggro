import { createRoot } from "react-dom/client"
import App from "./App.jsx"
import "./styles.css"

// Login page is always light; saved dark theme applies only after login
document.documentElement.dataset.theme =
    (localStorage.getItem("aggro_token") && localStorage.getItem("aggro_theme")) || "light"

createRoot(document.getElementById("root")).render(<App />)
