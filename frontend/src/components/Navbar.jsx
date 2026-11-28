import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
export default function Navbar() {
  const [open, setOpen] = useState(false); const { user, logout } = useAuth(); const nav = useNavigate()
  const links = [['/', 'Home'], ['/events', 'Explore Events'], ['/#categories', 'Categories'], ['/about', 'About']]
  const cls = ({ isActive }) => `px-3 py-2 rounded-lg hover:bg-white/10 transition ${isActive ? 'text-electric' : ''}`
  const Item = ({ to, l }) => to.includes('#') ? <Link to={to} className={cls({ isActive: false })}>{l}</Link> : <NavLink to={to} end className={cls}>{l}</NavLink>
  const out = async () => { await logout(); nav('/') }
  return <header className="sticky top-0 z-40 glass !rounded-none border-x-0 border-t-0">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 font-extrabold text-xl tracking-wide"><CalendarDays className="text-electric" />EVENTIFY</Link>
      <nav className="hidden md:flex items-center gap-1">
        {links.map(([to, l]) => <Item key={l} to={to} l={l} />)}
        {user ? <><Link to="/dashboard" className="btn btn-primary ml-2">Dashboard</Link><button className="btn btn-ghost" onClick={out}>Logout</button></>
          : <Link to="/login" className="btn btn-primary ml-2">Login</Link>}
      </nav>
      <button className="md:hidden p-2" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
    <AnimatePresence>{open && <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
      className="md:hidden overflow-hidden flex flex-col px-4 pb-4 gap-1" onClick={() => setOpen(false)}>
      {links.map(([to, l]) => <Item key={l} to={to} l={l} />)}
      {user ? <><Link to="/dashboard" className="btn btn-primary">Dashboard</Link><button className="btn btn-ghost" onClick={out}>Logout</button></> : <Link to="/login" className="btn btn-primary">Login</Link>}
    </motion.nav>}</AnimatePresence></header>
}
