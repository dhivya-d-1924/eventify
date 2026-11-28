import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, MessageCircle, Send, X } from 'lucide-react'
import api from '../services/api'
const HINTS = ['What events are coming up?', 'Any online events?', 'Which events use Python?']
export default function ChatWidget() {
  const [open, setOpen] = useState(false), [input, setInput] = useState(''), [busy, setBusy] = useState(false)
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: 'Hi! Ask me about event dates, venues, speakers or how to register.', events: [] }])
  const end = useRef()
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, open])
  const send = async (text) => {
    const message = (text ?? input).trim(); if (!message || busy) return
    const history = msgs.slice(1).map(({ role, content }) => ({ role, content }))
    setMsgs((m) => [...m, { role: 'user', content: message }]); setInput(''); setBusy(true)
    try { const { data } = await api.post('/chat/', { message, history }); setMsgs((m) => [...m, { role: 'assistant', content: data.reply, events: data.events }]) }
    catch (e) { setMsgs((m) => [...m, { role: 'assistant', content: e.response?.status === 429 ? 'Too many questions – wait a minute and try again.' : 'I can’t reach the server right now. Please try again.', events: [] }]) }
    finally { setBusy(false) }
  }
  return <>
    <button aria-label={open ? 'Close chat' : 'Open event assistant'} onClick={() => setOpen(!open)}
      className="fixed bottom-4 right-4 z-50 w-14 h-14 rounded-full btn-primary btn !p-0 shadow-xl">{open ? <X /> : <MessageCircle />}</button>
    <AnimatePresence>{open && <motion.section initial={{ opacity: 0, y: 20, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}
      className="fixed z-50 bottom-20 right-4 left-4 sm:left-auto sm:w-96 h-[70vh] max-h-[34rem] glass !bg-navy/90 flex flex-col overflow-hidden" aria-label="Event assistant">
      <header className="px-4 py-3 border-b border-white/10 flex items-center gap-2 font-bold"><Bot size={18} className="text-electric" />Event assistant</header>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
          <p className={`inline-block max-w-[85%] px-3 py-2 rounded-2xl whitespace-pre-line text-left ${m.role === 'user' ? 'bg-electric' : 'bg-white/10'}`}>{m.content}</p>
          {m.events?.length > 0 && <div className="mt-1 flex flex-wrap gap-2">{m.events.map((e) => <Link key={e.slug} to={`/events/${e.slug}`} onClick={() => setOpen(false)} className="text-xs text-electric underline">{e.title}</Link>)}</div>}</div>)}
        {busy && <p className="text-slate-400 animate-pulse">Thinking…</p>}
        {msgs.length === 1 && <div className="flex flex-wrap gap-2">{HINTS.map((h) => <button key={h} className="text-xs px-3 py-2 rounded-full bg-white/10 hover:bg-white/20" onClick={() => send(h)}>{h}</button>)}</div>}
        <div ref={end} /></div>
      <form onSubmit={(e) => { e.preventDefault(); send() }} className="p-3 border-t border-white/10 flex gap-2">
        <input className="input" placeholder="Ask about an event" maxLength={500} value={input} onChange={(e) => setInput(e.target.value)} aria-label="Message" />
        <button className="btn btn-primary !px-3" aria-label="Send" disabled={busy}><Send size={18} /></button></form>
    </motion.section>}</AnimatePresence></>
}
