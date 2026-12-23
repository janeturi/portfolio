import useReveal from './usereveal'
import useDrag from './usedrag'

export default function Doodle({ src, size = 100, rotate = 0, delay = 0, style }) {
  const ref = useReveal()
  const { moved, translate, handlers } = useDrag()
  return (
    <img
      ref={ref}
      className={moved ? 'doodle in peeled' : 'doodle'}
      src={src}
      alt=""
      aria-hidden="true"
      draggable="false"
      style={{ width: size, '--rot': `${rotate}deg`, '--d': `${delay}s`, translate, ...style }}
      {...handlers}
    />
  )
}
