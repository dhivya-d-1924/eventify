import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Calendar, Code2, Mic, Rocket, Ticket, Users } from 'lucide-react'
const FACES = [Calendar, Mic, Code2, Rocket, Users, Ticket]
const CHIPS = [['Workshops', 'top-2 -left-2'], ['Hackathons', 'top-1/2 -right-4'], ['Meetups', 'bottom-2 left-4']]
export default function Hero3D() {
  const reduce = useReducedMotion(), x = useMotionValue(0), y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-.5, .5], [14, -14]), { stiffness: 80, damping: 15 }), ry = useSpring(useTransform(x, [-.5, .5], [-20, 20]), { stiffness: 80, damping: 15 })
  if (reduce) return null
  const move = (e) => { if (e.pointerType === 'touch') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - .5); y.set((e.clientY - r.top) / r.height - .5) }
  return <div aria-hidden onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }} className="scene relative mx-auto w-64 h-64 sm:w-80 sm:h-80 lg:w-[26rem] lg:h-[26rem] grid place-items-center">
    <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="grid place-items-center w-full h-full">
      <div className="ring w-[85%] h-[85%]" /><div className="ring w-[65%] h-[65%]" style={{ animationDirection: 'reverse' }} />
      <div className="cube">{FACES.map((I, i) => <div key={i} className={`face f${i + 1}`}><I className="w-1/3 h-1/3" /></div>)}</div>
    </motion.div>
    {CHIPS.map(([t, pos], i) => <span key={t} className={`hidden sm:block absolute ${pos} glass !rounded-full px-4 py-2 text-sm`} style={{ animation: `float ${6 + i * 1.5}s ease-in-out infinite` }}>{t}</span>)}
  </div>
}
