import { useState } from 'react'

export default function useDrag() {
  const [{ x, y }, setSpot] = useState({ x: 0, y: 0 })
  return {
    moved: x !== 0 || y !== 0,
    translate: `${x}px ${y}px`,
    handlers: {
      onPointerDown: (e) => e.currentTarget.setPointerCapture(e.pointerId),
      onPointerMove: (e) => e.buttons && setSpot({ x: x + e.movementX, y: y + e.movementY }),
    },
  }
}
