import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, Globe, MapPin, Share2, User } from 'lucide-react'
import { fallbackFor, fmtDate, fmtTime, onImgError, safeUrl, shareEvent, statusBadge } from '../utils/format'
import useTilt from '../hooks/useTilt'
import { useToast } from './Toast'
export default function EventCard({ ev }) {
  const toast = useToast(), t = useTilt(9), badge = statusBadge(ev), open = ev.registration_open !== false
  return <div style={{ perspective: 900 }} className="h-full">
    <motion.article {...t.handlers} style={t.style} whileHover={t.reduce ? {} : { y: -8 }} className="card3d relative group h-full flex flex-col hover:shadow-2xl hover:shadow-electric/30 transition-shadow">
      <div className="relative h-44 rounded-t-2xl overflow-hidden" style={{ transform: 'translateZ(20px)' }}>
        <img src={ev.banner || fallbackFor(ev)} data-fallback={fallbackFor(ev)} alt={ev.title} loading="lazy" onError={onImgError} className="w-full h-full object-cover transition duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent" />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs bg-navy/80 backdrop-blur" style={{ transform: 'translateZ(30px)' }}>{ev.category_name}</span>
        <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs bg-electric flex items-center gap-1" style={{ transform: 'translateZ(30px)' }}>{ev.event_format === 'online' ? <><Globe size={12} />Online</> : <><MapPin size={12} />{(ev.venue || 'In-person').split(',')[0]}</>}</span>
        <span className={`absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-semibold ${badge.cls}`}>{badge.text}</span>
      </div>
      <div className="p-5 flex flex-col gap-3 flex-1" style={{ transform: 'translateZ(25px)' }}>
        <h3 className="font-bold text-lg leading-snug">{ev.title}</h3>
        <p className="text-slate-300 text-sm line-clamp-2">{ev.summary}</p>
        <div className="text-sm text-slate-400 space-y-1">
          <p className="flex gap-2 items-center"><Calendar size={14} />{fmtDate(ev.event_date)}, {fmtTime(ev.start_time)}</p>
          <p className="flex gap-2 items-center"><User size={14} />{ev.organizer || 'Organizer'}</p>
        </div>
        <div className="mt-auto flex gap-2 pt-2">
          <Link to={`/events/${ev.slug}`} className="btn btn-ghost flex-1 !px-3">Learn More</Link>
          {open ? <a href={safeUrl(ev.registration_url)} target="_blank" rel="noopener noreferrer" className="btn btn-primary flex-1 !px-3">Register</a>
            : <span className="btn btn-ghost flex-1 !px-3 opacity-60 cursor-not-allowed">Closed</span>}
          <button aria-label="Share event" className="btn btn-ghost !px-3" onClick={() => shareEvent(ev, toast)}><Share2 size={18} /></button>
        </div>
      </div>
      <motion.div aria-hidden style={{ background: t.glare }} className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.article></div>
}
export const Skeletons = ({ n = 6 }) => <>{Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton h-96" />)}</>
