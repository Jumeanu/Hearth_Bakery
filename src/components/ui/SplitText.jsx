import { motion } from 'framer-motion'

const THAI = /[฀-๿]/

/**
 * Mask reveal. Latin text reveals letter by letter; Thai reveals word by word,
 * because splitting Thai into code points would detach vowels and tone marks.
 */
export default function SplitText({ text: raw, delay = 0, className = '', whileInView = false, stagger = 0.03 }) {
  const text = raw.replace(/ ๆ/g, '\u00a0ๆ') // keep the Thai repetition mark with its word
  const thai = THAI.test(text)
  const anim = whileInView
    ? { initial: 'hide', whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } }
    : { initial: 'hide', animate: 'show' }
  const piece = { hide: { y: '110%' }, show: { y: '0%', transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } }
  return (
    <motion.span className={`inline-block ${className}`} {...anim} transition={{ staggerChildren: thai ? 0.08 : stagger, delayChildren: delay }} aria-label={text}>
      {text.split(' ').map((w, wi, arr) => (
        <span key={wi} className={`inline-block overflow-hidden align-bottom ${thai ? '-my-[.18em] py-[.18em]' : 'pb-[.08em]'}`} aria-hidden>
          {thai ? (
            <motion.span className="inline-block" variants={piece}>
              {w}
            </motion.span>
          ) : (
            w.split('').map((c, ci) => (
              <motion.span key={ci} className="inline-block" variants={piece}>
                {c}
              </motion.span>
            ))
          )}
          {wi < arr.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  )
}
