import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, Copy, ExternalLink, Globe, MapPin, Share2, Users } from 'lucide-react'
import api, { errMsg } from '../services/api'
import { copyLink, eventUrl, fmtDate, fmtTime, onImgError, safeUrl, shareEvent } from '../utils/format'
import { useToast } from '../components/Toast'
export default function EventDetail() {
  const { slug } = useParams(), toast = useToast(); const [ev, setEv] = useState(null), [err, setErr] = useState(''), [missing, setMissing] = useState(false)
  useEffect(() => { setEv(null); api.get(`/events/slug/${slug}/`).then((r) => setEv(r.data)).catch((e) => e.response?.status === 404 ? setMissing(true) : setErr(errMsg(e))) }, [slug])
  const Back = <Link to="/events" className="btn btn-ghost mb-6"><ArrowLeft size={16} />Back to events</Link>
  if (missing) return <div>{Back}<div className="glass p-10 text-center"><h1 className="text-2xl font-bold">This event is unavailable</h1><p className="text-slate-400 mt-2">It may have ended, been unpublished or never existed.</p></div></div>
  if (err) return <div>{Back}<p className="glass p-8 text-red-300">{err}</p></div>
  if (!ev) return <div className="skeleton h-[32rem]" />
  const Meta = ({ I, children }) => <p className="flex gap-3 items-start"><I size={18} className="text-electric mt-0.5 shrink-0" /><span>{children}</span></p>
  return <div>{Back}
    <div className="glass overflow-hidden"><img src={ev.banner || 'https://picsum.photos/seed/eventify/1200/500'} alt={ev.title} onError={onImgError} className="w-full h-56 sm:h-96 object-cover" />
      <div className="p-6 sm:p-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4"><span className="px-3 py-1 rounded-full text-xs bg-electric/30">{ev.category_name}</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{ev.title}</h1><p className="text-slate-300 text-lg">{ev.summary}</p>
          <p className="whitespace-pre-line text-slate-200 leading-relaxed">{ev.description}</p>
          <div className="flex flex-wrap gap-2">{ev.technologies.map((t) => <span key={t} className="px-3 py-1 rounded-full text-sm bg-white/10">{t}</span>)}</div></div>
        <aside className="glass p-5 space-y-4 h-fit text-sm">
          <Meta I={Calendar}>{fmtDate(ev.event_date)}</Meta><Meta I={Clock}>{fmtTime(ev.start_time)} – {fmtTime(ev.end_time)}</Meta>
          {ev.event_format === 'online' ? <Meta I={Globe}>Online · <a className="text-electric underline break-all" href={safeUrl(ev.online_link)} target="_blank" rel="noopener noreferrer">Meeting link</a></Meta> : <Meta I={MapPin}>{ev.venue}</Meta>}
          {ev.target_audience && <Meta I={Users}>{ev.target_audience}</Meta>}<p className="text-slate-400">Organized by <b className="text-white">{ev.organizer}</b></p>
          <a className="btn btn-primary w-full" href={safeUrl(ev.registration_url)} target="_blank" rel="noopener noreferrer">Register<ExternalLink size={16} /></a>
          <div className="flex gap-2"><button className="btn btn-ghost flex-1" onClick={() => shareEvent(ev, toast)}><Share2 size={16} />Share</button>
            <button className="btn btn-ghost flex-1" onClick={() => copyLink(eventUrl(ev.slug), toast)}><Copy size={16} />Copy link</button></div>
        </aside></div></div></div>
}
