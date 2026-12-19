import { motion, useReducedMotion } from 'motion/react'

// 배경색을 직접 바꾸는 대신, 색이 다른 층을 겹쳐 두고 opacity만 바꾼다
export default function Water({ level }: { level: number }) {
  const reduced = useReducedMotion()
  return [1, 2, 3, 4].map((layer) => (
    <motion.div
      key={layer}
      aria-hidden
      className="water"
      style={{ background: `var(--bg-water-${layer})` }}
      initial={false}
      animate={{ opacity: layer <= level ? 1 : 0 }}
      transition={{ duration: reduced ? 0.15 : 0.5, ease: 'easeInOut' }}
    />
  ))
}
