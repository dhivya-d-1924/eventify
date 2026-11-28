import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import { ToastProvider } from './components/Toast'
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Explore from './pages/Explore'
import EventDetail from './pages/EventDetail'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import EventForm from './pages/EventForm'
import ChatWidget from './components/ChatWidget'
const Protected = ({ children }) => { const { user } = useAuth(); return user ? children : <Navigate to="/login" replace /> }
const Page = ({ children }) => <motion.main initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto px-4 py-8">{children}</motion.main>
const About = () => <Page><div className="glass p-8 max-w-2xl"><h1 className="text-3xl font-extrabold mb-3">About Eventify</h1><p className="text-slate-300">Eventify helps organizers publish tech events and helps people discover, share and register for them.</p></div></Page>
export default function App() {
  const loc = useLocation()
  return <ToastProvider><Navbar /><ChatWidget />
    <AnimatePresence mode="wait"><Routes location={loc} key={loc.pathname}>
      <Route path="/" element={<Page><Home /></Page>} />
      <Route path="/events" element={<Page><Explore /></Page>} />
      <Route path="/events/:slug" element={<Page><EventDetail /></Page>} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<Page><Login /></Page>} />
      <Route path="/dashboard" element={<Protected><Page><Dashboard /></Page></Protected>} />
      <Route path="/dashboard/new" element={<Protected><Page><EventForm /></Page></Protected>} />
      <Route path="/dashboard/edit/:id" element={<Protected><Page><EventForm /></Page></Protected>} />
      <Route path="*" element={<Page><p>Page not found. <Link className="text-electric" to="/">Go home</Link></p></Page>} />
    </Routes></AnimatePresence>
    <footer className="border-t border-white/10 mt-16 py-8 text-center text-slate-400 text-sm">© {new Date().getFullYear()} EVENTIFY · Built for organizers and learners</footer></ToastProvider>
}
