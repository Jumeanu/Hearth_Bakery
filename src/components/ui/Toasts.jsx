import { AnimatePresence, motion } from 'framer-motion'
import { Check, AlertCircle } from 'lucide-react'
import { useStore } from '../../store/store'

export default function Toasts() {
  const { toasts } = useStore()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="flex items-center gap-2.5 rounded-full bg-cocoa px-5 py-3 text-sm text-highlight shadow-lift"
          >
            {t.tone === 'error' ? <AlertCircle size={16} className="text-terracotta" /> : <Check size={16} className="text-sage" />}
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
