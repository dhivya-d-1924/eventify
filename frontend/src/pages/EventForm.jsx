import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api, { errMsg, fieldErrors } from '../services/api'
import { useToast } from '../components/Toast'
const blank = { title: '', summary: '', description: '', banner_url: '', category: '', technologies: '', event_date: '', start_time: '', end_time: '', event_format: 'in_person', venue: '', online_link: '', target_audience: '', registration_url: '', organizer: '' }
const isUrl = (v) => { try { return ['http:', 'https:'].includes(new URL(v).protocol) } catch { return false } }
const ErrCtx = createContext({})
const Field = ({ k, label, req, children }) => { const errs = useContext(ErrCtx); return <label className="block"><span className="text-sm text-slate-300">{label}{req && <span className="text-red-400"> *</span>}</span>{children}{errs[k] && <span role="alert" className="text-red-300 text-xs">{errs[k]}</span>}</label> }
export default function EventForm() {
  const { id } = useParams(), nav = useNavigate(), toast = useToast()
  const [f, setF] = useState(blank), [cats, setCats] = useState([]), [errs, setErrs] = useState({}), [file, setFile] = useState(null), [busy, setBusy] = useState(false)
  useEffect(() => { api.get('/categories/').then((r) => setCats(r.data))
    if (id) api.get(`/events/${id}/?manage=1`).then(({ data }) => setF({ ...blank, ...data, technologies: data.technologies.join(', '), start_time: data.start_time.slice(0, 5), end_time: data.end_time.slice(0, 5) })).catch((e) => toast(errMsg(e), 'err')) }, [id])
  const validate = (status) => { const e = {}
    ;['title', 'summary', 'description', 'category', 'event_date', 'start_time', 'end_time'].forEach((k) => { if (!String(f[k]).trim()) e[k] = 'Required' })
    if (f.start_time && f.end_time && f.end_time <= f.start_time) e.end_time = 'End time must be after start time'
    ;['banner_url', 'online_link', 'registration_url'].forEach((k) => { if (f[k] && !isUrl(f[k])) e[k] = 'Enter a valid http(s) URL' })
    if (status === 'published') {
      if (f.event_date && f.event_date < new Date().toLocaleDateString('en-CA')) e.event_date = 'Published events cannot be in the past'
      if (!f.registration_url) e.registration_url = 'Required to publish'; if (!f.organizer) e.organizer = 'Required to publish'
      if (f.event_format === 'online' && !f.online_link) e.online_link = 'Meeting URL required'; if (f.event_format === 'in_person' && !f.venue) e.venue = 'Venue required' }
    return e }
  const save = async (status) => { const e = validate(status); setErrs(e); if (Object.keys(e).length) return toast('Fix the highlighted fields', 'err')
    const fd = new FormData(); Object.entries({ ...f, status }).forEach(([k, v]) => { if (!['technologies', 'banner', 'banner_image', 'category_name', 'slug', 'owner', 'is_featured', 'time_status', 'days_until', 'registration_open'].includes(k) && v != null) fd.append(k, v) })
    fd.append('category', f.category); f.technologies.split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => fd.append('technologies', t)); if (file) fd.append('banner_image', file)
    setBusy(true)
    try { id ? await api.patch(`/events/${id}/`, fd) : await api.post('/events/', fd); toast(status === 'published' ? 'Published' : 'Draft saved'); nav('/dashboard') }
    catch (x) { setErrs(Object.fromEntries(Object.entries(fieldErrors(x)).map(([k, v]) => [k, [].concat(v)[0]]))); toast(errMsg(x), 'err') } finally { setBusy(false) } }
  const bind = (k) => ({ value: f[k] ?? '', onChange: (e) => { setF({ ...f, [k]: e.target.value }); if (errs[k]) setErrs(({ [k]: _, ...rest }) => rest) } })
  const preview = file ? URL.createObjectURL(file) : isUrl(f.banner_url) ? f.banner_url : ''
  return <ErrCtx.Provider value={errs}><form onSubmit={(e) => e.preventDefault()} className="glass p-6 sm:p-8 grid gap-4 sm:grid-cols-2 max-w-4xl mx-auto"><h1 className="text-2xl font-extrabold sm:col-span-2">{id ? 'Edit event' : 'Create event'}</h1>
    <div className="sm:col-span-2"><Field k="title" label="Event title" req><input className="input" maxLength={200} {...bind('title')} /></Field></div>
    <div className="sm:col-span-2"><Field k="summary" label="Short summary" req><input className="input" maxLength={300} {...bind('summary')} /></Field></div>
    <div className="sm:col-span-2"><Field k="description" label="Full description" req><textarea rows={5} className="input" {...bind('description')} /></Field></div>
    <Field k="banner_url" label="Banner image URL"><input className="input" {...bind('banner_url')} /></Field>
    <Field k="banner_image" label="…or upload (jpg/png/webp, max 2 MB)"><input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={(e) => { const x = e.target.files[0]; if (x && x.size > 2097152) { toast('Image must be 2 MB or smaller', 'err'); e.target.value = '' } else setFile(x) }} /></Field>
    {preview && <img src={preview} alt="Banner preview" className="sm:col-span-2 h-40 w-full object-cover rounded-xl" />}
    <Field k="category" label="Category" req><select className="input" {...bind('category')}><option value="">Select…</option>{cats.map((c) => <option className="text-black" key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
    <Field k="technologies" label="Technology / interest tags (comma-separated)"><input className="input" placeholder="Python, React" {...bind('technologies')} /></Field>
    <Field k="event_date" label="Event date" req><input type="date" className="input" {...bind('event_date')} /></Field>
    <Field k="event_format" label="Format"><select className="input" {...bind('event_format')}><option className="text-black" value="in_person">In-person</option><option className="text-black" value="online">Online</option></select></Field>
    <Field k="start_time" label="Start time" req><input type="time" className="input" {...bind('start_time')} /></Field>
    <Field k="end_time" label="End time" req><input type="time" className="input" {...bind('end_time')} /></Field>
    {f.event_format === 'online' ? <Field k="online_link" label="Meeting URL"><input className="input" {...bind('online_link')} /></Field> : <Field k="venue" label="Venue address"><input className="input" {...bind('venue')} /></Field>}
    <Field k="target_audience" label="Target audience"><input className="input" {...bind('target_audience')} /></Field>
    <Field k="registration_url" label="Registration URL"><input className="input" {...bind('registration_url')} /></Field>
    <Field k="organizer" label="Organizer name"><input className="input" {...bind('organizer')} /></Field>
    <div className="sm:col-span-2 flex flex-wrap gap-3 justify-end pt-2"><button className="btn btn-ghost" onClick={() => nav('/dashboard')}>Cancel</button>
      <button className="btn btn-ghost" disabled={busy} onClick={() => save('draft')}>Save draft</button><button className="btn btn-primary" disabled={busy} onClick={() => save('published')}>Publish event</button></div></form></ErrCtx.Provider>
}
