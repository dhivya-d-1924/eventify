import { Link } from 'react-router-dom'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Calendar, Globe, MapPin, Share2, User } from 'lucide-react'
import { fmtDate, fmtTime, onImgError, safeUrl, shareEvent } from '../utils/format'
import { useToast } from './Toast'
export default function EventCard({ ev }) {
  const toast = useToast(), reduce = useReducedMotion()
  const x = useMotionValue(0), y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-.5, .5], [8, -8]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(x, [-.5, .5], [-8, 8]), { stiffness: 200, damping: 20 })
  const move = (e) => { if (reduce) return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - .5); y.set((e.clientY - r.top) / r.height - .5) }
  return <div style={{ perspective: 900 }} className="h-full">
    <motion.article onMouseMove={move} onMouseLeave={() => { x.set(0); y.set(0) }} style={reduce ? {} : { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
      whileHover={reduce ? {} : { y: -6 }} className="glass overflow-hidden group h-full flex flex-col hover:shadow-2xl hover:shadow-electric/30 transition-shadow">
      <div className="relative h-44 overflow-hidden">
        <img src={ev.banner || 'https://picsum.photos/seed/eventify/800/400'} alt={ev.title} loading="lazy" onError={onImgError} className="w-full h-full object-cover transition duration-500 group-hover:scale-110" />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs bg-navy/80 backdrop-blur">{ev.category_name}</span>
        <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs bg-electric flex items-center gap-1">{ev.event_format === 'online' ? <><Globe size={12} />Online</> : <><MapPin size={12} />{(ev.venue || 'In-person').split(',')[0]}</>}</span>
      </div>
      <div className="p-5 flex flex-col gap-3 flex-1">
        <h3 className="font-bold text-lg leading-snug">{ev.title}</h3>
        <p className="text-slate-300 text-sm line-clamp-2">{ev.summary}</p>
        <div className="text-sm text-slate-400 space-y-1">
          <p className="flex gap-2 items-center"><Calendar size={14} />{fmtDate(ev.event_date)}, {fmtTime(ev.start_time)}</p>
          <p className="flex gap-2 items-center"><User size={14} />{ev.organizer}</p>
        </div>
        <div className="mt-auto flex gap-2 pt-2">
          <Link to={`/events/${ev.slug}`} className="btn btn-ghost flex-1 !px-3">Learn More</Link>
          <a href={safeUrl(ev.registration_url)} target="_blank" rel="noopener noreferrer" className="btn btn-primary flex-1 !px-3">Register</a>
          <button aria-label="Share event" className="btn btn-ghost !px-3" onClick={() => shareEvent(ev, toast)}><Share2 size={18} /></button>
        </div>
      </div>
    </motion.article></div>
}
export const Skeletons = ({ n = 6 }) => <>{Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton h-96" />)}</>
