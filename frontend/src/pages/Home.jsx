import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Search, Sparkles, ShieldCheck, Share2, Zap } from 'lucide-react'
import api, { errMsg } from '../services/api'
import Hero3D from '../components/Hero3D'
import EventCard, { Skeletons } from '../components/EventCard'
const Row = ({ title, items, err, loading }) => <motion.section initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} className="mt-16"><h2 className="text-2xl font-extrabold mb-6">{title}</h2>
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{loading ? <Skeletons n={3} /> : err ? <p className="text-red-300">{err}</p> : items.length ? items.map((e) => <EventCard key={e.id} ev={e} />) : <p className="text-slate-400">No events yet.</p>}</div></motion.section>
export default function Home() {
  const [q, setQ] = useState(''), nav = useNavigate(), loc = useLocation(), reduce = useReducedMotion()
  const [d, setD] = useState({ featured: [], upcoming: [], cats: [] }), [loading, setLoading] = useState(true), [err, setErr] = useState('')
  const { scrollY } = useScroll(); const py = useTransform(scrollY, [0, 400], [0, reduce ? 0 : -80])
  useEffect(() => { Promise.all([api.get('/events/featured/'), api.get('/events/upcoming/'), api.get('/categories/')])
    .then(([f, u, c]) => setD({ featured: f.data, upcoming: u.data, cats: c.data })).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false)) }, [])
  useEffect(() => { if (loc.hash && !loading) document.querySelector(loc.hash)?.scrollIntoView({ behavior: 'smooth' }) }, [loc.hash, loading])
  return <>
    <section className="relative py-10 sm:py-16 grid lg:grid-cols-2 gap-8 items-center text-center lg:text-left">
      <motion.div style={{ y: py }}>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sm mb-4"><Sparkles size={14} className="text-electric" />Tech events, all in one place</span>
        <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight">Discover Events That Inspire You</h1>
        <p className="mt-4 text-slate-300 max-w-xl mx-auto lg:mx-0">Explore technology conferences, workshops, hackathons, networking events and more.</p>
        <form onSubmit={(e) => { e.preventDefault(); nav(`/events?search=${encodeURIComponent(q)}`) }} className="glass mt-8 max-w-xl mx-auto lg:mx-0 p-2 flex gap-2">
          <input className="input !border-0 !bg-transparent" placeholder="Search events, e.g. Python" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search events" />
          <button className="btn btn-primary"><Search size={18} />Search</button></form>
        <Link to="/events" className="btn btn-ghost mt-5">Explore Events</Link>
      </motion.div>
      <Hero3D />
    </section>
    <Row title="Featured events" items={d.featured} err={err} loading={loading} />
    <section id="categories" className="mt-16 scroll-mt-24"><h2 className="text-2xl font-extrabold mb-6">Popular categories</h2><div className="flex flex-wrap gap-3">
      {d.cats.map((c) => <Link key={c.id} to={`/events?category=${c.slug}`} className="glass px-5 py-3 hover:bg-electric/30 hover:-translate-y-1 transition">{c.name}</Link>)}</div></section>
    <Row title="Upcoming events" items={d.upcoming} err={err} loading={loading} />
    <section className="mt-16 grid gap-6 sm:grid-cols-3">
      {[[Sparkles, 'Curated tech events', 'Only published, verified events appear.'], [Share2, 'Share in one tap', 'Every event has its own link.'], [ShieldCheck, 'Trusted organizers', 'Only authorized organizers can publish.']].map(([I, t, s]) =>
        <motion.div key={t} whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 24 }} viewport={{ once: true }} className="glass p-6"><I className="text-electric mb-3" /><h3 className="font-bold">{t}</h3><p className="text-slate-400 text-sm mt-1">{s}</p></motion.div>)}</section>
    <section className="glass mt-16 p-8 sm:p-12 text-center"><Zap className="mx-auto text-electric mb-3" /><h2 className="text-2xl sm:text-3xl font-extrabold">Hosting an event?</h2>
      <p className="text-slate-300 mt-2">Publish it to Eventify and reach the right audience.</p><Link to="/login" className="btn btn-primary mt-5">Become an organizer</Link></section></>
}
