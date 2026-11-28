export const fmtDate = (d) => new Date(d + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
export const fmtTime = (t) => new Date('1970-01-01T' + t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
export const eventUrl = (slug) => `${window.location.origin}/events/${slug}`
export async function copyLink(url, toast) {
  try { await navigator.clipboard.writeText(url) } catch {
    const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove()
  }
  toast('Link copied to clipboard')
}
export async function shareEvent(ev, toast) {
  const url = eventUrl(ev.slug)
  if (navigator.share) { try { await navigator.share({ title: ev.title, text: ev.summary, url }); return } catch (e) { if (e.name === 'AbortError') return } }
  copyLink(url, toast)
}
export const safeUrl = (u) => /^https?:\/\//i.test(u || '') ? u : '#'
const THEMES = [[/security|cyber/i, '🔐', '#0f766e', '#1e3a8a'], [/ai|machine|generative/i, '🤖', '#7c3aed', '#2563eb'], [/cloud|devops/i, '☁️', '#0ea5e9', '#4f46e5'],
  [/hackathon/i, '🚀', '#db2777', '#7c3aed'], [/meetup/i, '🤝', '#2563eb', '#9333ea'], [/workshop|python|react/i, '💻', '#2f6bff', '#5b21b6'], [/conference|summit/i, '🎤', '#4f46e5', '#be185d']]
export function fallbackFor(ev = {}) {
  const key = `${ev.title || ''} ${ev.category_name || ''}`; const [, icon, c1, c2] = THEMES.find(([re]) => re.test(key)) || [0, '🎟️', '#2f6bff', '#5b21b6']
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/></linearGradient></defs><rect width='800' height='400' fill='url(#g)'/><circle cx='120' cy='80' r='120' fill='white' opacity='.08'/><circle cx='700' cy='340' r='160' fill='white' opacity='.08'/><text x='400' y='250' font-size='150' text-anchor='middle'>${icon}</text></svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}
export const onImgError = (e) => { const img = e.currentTarget; img.onerror = null; img.src = img.dataset.fallback }
export function statusBadge(ev) {
  if (ev.time_status === 'live') return { text: 'Live now', cls: 'bg-emerald-500 animate-pulse' }
  if (ev.time_status === 'ended') return { text: 'Ended', cls: 'bg-slate-600' }
  const d = ev.days_until
  if (d === 0) return { text: 'Today', cls: 'bg-amber-500' }
  return d === 1 ? { text: 'Tomorrow', cls: 'bg-amber-500' } : { text: `In ${d} days`, cls: 'bg-white/25' }
}
