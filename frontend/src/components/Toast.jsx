import { createContext, useCallback, useContext, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
const T = createContext()
export const useToast = () => useContext(T)
export function ToastProvider({ children }) {
  const [list, setList] = useState([])
  const toast = useCallback((msg, type = 'ok') => { const id = Date.now() + Math.random(); setList((l) => [...l, { id, msg, type }]); setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3500) }, [])
  return <T.Provider value={toast}>{children}
    <div className="fixed bottom-24 inset-x-4 sm:left-auto sm:right-6 z-50 space-y-2" role="status" aria-live="polite"><AnimatePresence>
      {list.map((t) => <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        className={`glass px-4 py-3 border-l-4 ${t.type === 'err' ? 'border-red-400' : 'border-emerald-400'}`}>{t.msg}</motion.div>)}
    </AnimatePresence></div></T.Provider>
}
