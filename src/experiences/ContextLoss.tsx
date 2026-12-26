import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

export function ContextLoss({ onLoss }: { onLoss: () => void }) {
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLoss)
    return () => canvas.removeEventListener('webglcontextlost', onLoss)
  }, [canvas, onLoss])
  return null
}
