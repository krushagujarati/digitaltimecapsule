"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import api from "../api/axios.js"

export default function Signup() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError("")
    try {
      await api.post("/api/auth/signup", { email, password })
      navigate("/dashboard")
    } catch (e) {
      setError(e?.response?.data?.error || "Signup failed")
    }
  }

  return (
    <div className="grid" style={{ maxWidth: 420, margin: "0 auto" }}>
      <div className="card">
        <h2>Signup</h2>
        <form onSubmit={onSubmit} className="grid">
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <div style={{ color: "crimson" }}>{error}</div>}
          <button className="button" type="submit">
            Create Account
          </button>
        </form>
        <p style={{ marginTop: 12 }}>
          Have an account?{" "}
          <Link className="link" to="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}
