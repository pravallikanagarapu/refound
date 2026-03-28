'use client'
import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import clsx from 'clsx'

type Toast = { id: string; message: string; type: 'success' | 'error' | 'info' }
type ToastCtx = { toast: (msg: string, type?: Toast['type']) => void }

const Ctx = createContext<ToastCtx>({ toast: () => {} })
export const useToast = () => useContext(Ctx)

let _toast: ToastCtx['toast'] = () => {}
export const toast = (msg: string, type: Toast['type'] = 'info') => _toast(msg, type)

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const add = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800)
  }, [])

  useEffect(() => { _toast = add }, [add])

  return (
    <Ctx.Provider value={{ toast: add }}>
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[999] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className={clsx(
            'animate-fade-up px-5 py-3 rounded-2xl text-sm font-medium shadow-lifted text-white pointer-events-auto',
            t.type === 'success' && 'bg-moss-dark',
            t.type === 'error' && 'bg-clay',
            t.type === 'info' && 'bg-ink',
          )}>
            {t.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
