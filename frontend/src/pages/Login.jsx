import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { errMsg } from '../services/api'
export default function Login() {
  const { login } = useAuth(), nav = useNavigate(); const [f, setF] = useState({ username: '', password: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr('')
    try { await login(f.username, f.password); nav('/dashboard') } catch (x) { setErr(x.response?.status === 401 ? 'Wrong username or password.' : errMsg(x)) } finally { setBusy(false) } }
  return <form onSubmit={submit} className="glass max-w-md mx-auto p-8 space-y-4"><h1 className="text-2xl font-extrabold">Organizer login</h1>
    {err && <p role="alert" className="text-red-300 text-sm">{err}</p>}
    <input className="input" placeholder="Username" autoComplete="username" required value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
    <input className="input" type="password" placeholder="Password" autoComplete="current-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
    <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form>
}
