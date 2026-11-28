import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
export default function useTilt(max = 8) {
  const reduce = useReducedMotion(), x = useMotionValue(0), y = useMotionValue(0)
  const cfg = { stiffness: 200, damping: 20 }
  const rx = useSpring(useTransform(y, [-.5, .5], [max, -max]), cfg), ry = useSpring(useTransform(x, [-.5, .5], [-max, max]), cfg)
  const glare = useTransform([x, y], ([a, b]) => `radial-gradient(circle at ${(a + .5) * 100}% ${(b + .5) * 100}%, rgba(255,255,255,.22), transparent 55%)`)
  const onPointerMove = (e) => { if (reduce || e.pointerType === 'touch') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - .5); y.set((e.clientY - r.top) / r.height - .5) }
  const onPointerLeave = () => { x.set(0); y.set(0) }
  return { reduce, glare, handlers: { onPointerMove, onPointerLeave }, style: reduce ? {} : { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' } }
}
