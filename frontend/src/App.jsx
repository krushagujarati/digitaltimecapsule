"use client"
import { Link, Outlet, useNavigate } from "react-router-dom"
import api from "./api/axios.js"

export default function App() {
  const navigate = useNavigate()

  async function logout() {
    await api.post("/api/auth/logout")
    navigate("/login")
  }

  return (
    <>
      <header className="nav">
        <div>
          <Link className="link" to="/dashboard">
            Digital Time Capsule
          </Link>
        </div>
        <nav style={{ display: "flex", gap: 12 }}>
          <Link className="link" to="/login">
            Login
          </Link>
          <Link className="link" to="/signup">
            Signup
          </Link>
          <button className="button" onClick={logout}>
            Logout
          </button>
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
