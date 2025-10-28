"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { api } from "../api.js"

export default function Register() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError("")
    try {
      await api.post("/auth/register", { email, password })
      navigate("/dashboard")
    } catch (e) {
      setError(e.response?.data?.error || "Registration failed")
    }
  }

  return (
    <div className="grid" style={{ placeItems: "center", minHeight: "60vh" }}>
      <div className="card" style={{ width: 420 }}>
        <h3>Create account</h3>
        <p className="muted">Start your time capsule</p>
        <form className="grid" onSubmit={onSubmit} style={{ gap: 12, marginTop: 12 }}>
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <div className="badge" style={{ background: "#ef4444" }}>
              {error}
            </div>
          )}
          <button type="submit">Register</button>
        </form>
        <div style={{ marginTop: 12 }} className="muted">
          Have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  )
}
