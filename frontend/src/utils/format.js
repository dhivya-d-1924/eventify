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
export const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#2f6bff'/><stop offset='1' stop-color='#5b21b6'/></linearGradient></defs><rect width='800' height='400' fill='url(#g)'/></svg>")
export const onImgError = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK }
