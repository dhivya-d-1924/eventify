import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api' })
api.interceptors.request.use((c) => { const t = localStorage.getItem('access'); if (t) c.headers.Authorization = `Bearer ${t}`; return c })
api.interceptors.response.use((r) => r, async (err) => {
  const orig = err.config, refresh = localStorage.getItem('refresh')
  if (err.response?.status === 401 && refresh && !orig._retry && !orig.url.includes('auth/')) {
    orig._retry = true
    try {
      const { data } = await axios.post(`${api.defaults.baseURL}/auth/refresh/`, { refresh })
      localStorage.setItem('access', data.access); if (data.refresh) localStorage.setItem('refresh', data.refresh)
      return api(orig)
    } catch { localStorage.clear(); window.location.href = '/login' }
  }
  return Promise.reject(err)
})
export const errMsg = (e) => e.response?.data?.error || (e.response ? 'Something went wrong.' : 'Cannot reach the server. Check your connection and retry.')
export const fieldErrors = (e) => e.response?.data?.errors || {}
export default api
