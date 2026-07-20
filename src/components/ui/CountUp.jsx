import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'

export default function CountUp({ value, format = (v) => Math.round(v), duration = 1.1, className }) {
  const [display, setDisplay] = useState(value)
  const prev = useRef(value)

  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    })
    prev.current = value
    return () => controls.stop()
  }, [value, duration])

  return <span className={className}>{format(display)}</span>
}
