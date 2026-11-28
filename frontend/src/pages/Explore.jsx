import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX, X } from 'lucide-react'
import api, { errMsg } from '../services/api'
import EventCard, { Skeletons } from '../components/EventCard'
export default function Explore() {
  const [sp, setSp] = useSearchParams(); const [cats, setCats] = useState([])
  const [data, setData] = useState({ results: [], count: 0 }), [loading, setLoading] = useState(true), [err, setErr] = useState('')
  const f = (k) => sp.get(k) || ''
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== 'page') n.delete('page'); setSp(n) }
  const query = sp.toString()
  useEffect(() => { api.get('/categories/').then((r) => setCats(r.data)).catch(() => {}) }, [])
  useEffect(() => {
    setLoading(true); setErr('')
    const t = setTimeout(() => api.get(`/events/?${query}`).then((r) => setData(r.data)).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false)), 250)
    return () => clearTimeout(t)
  }, [query])
  const pages = Math.ceil(data.count / 9)
  return <div>
    <h1 className="text-3xl font-extrabold mb-6">Explore events</h1>
    <div className="glass p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      <input className="input lg:col-span-2" placeholder="Search by title or keyword" value={f('search')} onChange={(e) => set('search', e.target.value)} aria-label="Search" />
      <select className="input" value={f('category')} onChange={(e) => set('category', e.target.value)} aria-label="Category"><option value="">All categories</option>{cats.map((c) => <option className="text-black" key={c.id} value={c.slug}>{c.name}</option>)}</select>
      <select className="input" value={f('event_format')} onChange={(e) => set('event_format', e.target.value)} aria-label="Format"><option value="">Online or in-person</option><option className="text-black" value="online">Online</option><option className="text-black" value="in_person">In-person</option></select>
      <input type="date" className="input" value={f('date')} onChange={(e) => set('date', e.target.value)} aria-label="Date" />
      <input className="input" placeholder="Technology, e.g. React" value={f('technology')} onChange={(e) => set('technology', e.target.value)} aria-label="Technology" />
      <select className="input" value={f('ordering')} onChange={(e) => set('ordering', e.target.value)} aria-label="Sort"><option value="">Upcoming first</option><option className="text-black" value="-created_at">Newest</option></select>
      <button className="btn btn-ghost" onClick={() => setSp({})}><X size={16} />Clear all filters</button>
    </div>
    {err ? <div className="glass p-8 text-center"><p className="text-red-300 mb-4">{err}</p><button className="btn btn-primary" onClick={() => setSp(new URLSearchParams(sp))}>Try again</button></div>
      : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{loading ? <Skeletons /> : data.results.map((e) => <EventCard key={e.id} ev={e} />)}</div>}
    {!loading && !err && !data.results.length && <div className="glass p-10 text-center"><SearchX className="mx-auto mb-3 text-electric" /><p>No events match these filters.</p><button className="btn btn-primary mt-4" onClick={() => setSp({})}>Clear filters</button></div>}
    {pages > 1 && <div className="flex justify-center gap-2 mt-8 flex-wrap">{Array.from({ length: pages }, (_, i) => i + 1).map((p) =>
      <button key={p} onClick={() => set('page', p)} className={`btn ${String(p) === (f('page') || '1') ? 'btn-primary' : 'btn-ghost'} !px-4`}>{p}</button>)}</div>}
  </div>
}
