import { useRef } from 'react'
import '../styles/cats.css'
import useGooglyEyes from './useGooglyEyes'

export default function GooglyCat({ src, eyes, className }) {
  const eyeRefs = useRef([])
  useGooglyEyes(eyeRefs)

  return (
    <div className={className}>
      <img src={src} alt="" draggable="false" />
      {eyes.map(([left, top, width], i) => (
        <div key={i} className="eye" ref={(el) => { eyeRefs.current[i] = el }} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}>
          <div className="pupil" />
        </div>
      ))}
    </div>
  )
}
