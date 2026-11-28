import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import api, { errMsg } from '../services/api'
import { fmtDate } from '../utils/format'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
export default function Dashboard() {
  const toast = useToast(), { user } = useAuth(); const [stats, setStats] = useState({}), [rows, setRows] = useState([]), [loading, setLoading] = useState(true), [err, setErr] = useState('')
  const load = () => { setLoading(true); Promise.all([api.get('/events/stats/?manage=1'), api.get('/events/?manage=1&ordering=-created_at')])
    .then(([s, r]) => { setStats(s.data); setRows(r.data.results) }).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false)) }
  useEffect(load, [])
  const toggle = async (ev) => { try { await api.post(`/events/${ev.id}/${ev.status === 'published' ? 'unpublish' : 'publish'}/`); toast(ev.status === 'published' ? 'Unpublished' : 'Published'); load() }
    catch (e) { toast(Object.values(e.response?.data?.errors || {})[0] || errMsg(e), 'err') } }
  const feature = async (ev) => { try { await api.patch(`/events/${ev.id}/`, { is_featured: !ev.is_featured }); toast(ev.is_featured ? 'Removed from featured' : 'Featured on home page'); load() } catch (e) { toast(Object.values(e.response?.data?.errors || {})[0] || errMsg(e), 'err') } }
  const del = async (ev) => { if (!window.confirm(`Delete "${ev.title}"? This cannot be undone.`)) return
    try { await api.delete(`/events/${ev.id}/`); toast('Event deleted'); load() } catch (e) { toast(errMsg(e), 'err') } }
  return <div><div className="flex flex-wrap justify-between gap-3 mb-6"><h1 className="text-3xl font-extrabold">Dashboard</h1><Link to="/dashboard/new" className="btn btn-primary"><Plus size={18} />Create event</Link></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{[['total', 'Total events'], ['published', 'Published'], ['draft', 'Drafts'], ['upcoming', 'Upcoming']].map(([k, l]) =>
      <div key={k} className="glass p-5"><p className="text-3xl font-extrabold">{stats[k] ?? '–'}</p><p className="text-slate-400 text-sm">{l}</p></div>)}</div>
    {err && <p className="text-red-300">{err}</p>}{loading ? <div className="skeleton h-48" /> : !rows.length ? <div className="glass p-8 text-center">No events yet. Create your first one.</div> :
      <div className="glass divide-y divide-white/10">{rows.map((ev) => <div key={ev.id} className="p-4 flex flex-wrap items-center gap-3 justify-between">
        <div className="min-w-0"><Link to={`/events/${ev.slug}`} className="font-semibold hover:text-electric">{ev.title}</Link><p className="text-sm text-slate-400">{fmtDate(ev.event_date)} · <span className={ev.status === 'published' ? 'text-emerald-300' : 'text-amber-300'}>{ev.status}</span></p></div>
        <div className="flex gap-2">{user?.role === 'admin' && <button className="btn btn-ghost !px-3" aria-label="Toggle featured" onClick={() => feature(ev)}><Star size={16} className={ev.is_featured ? 'fill-amber-400 text-amber-400' : ''} /></button>}<button className="btn btn-ghost !px-3" aria-label="Toggle publish" onClick={() => toggle(ev)}>{ev.status === 'published' ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          <Link className="btn btn-ghost !px-3" aria-label="Edit" to={`/dashboard/edit/${ev.id}`}><Pencil size={16} /></Link>
          <button className="btn btn-ghost !px-3 text-red-300" aria-label="Delete" onClick={() => del(ev)}><Trash2 size={16} /></button></div></div>)}</div>}</div>
}
