let available: boolean | undefined

/** Probe once when a desktop experience is first requested. */
export function supportsWebGL() {
  if (available !== undefined) return available
  try {
    const context = document.createElement('canvas').getContext('webgl2', { powerPreference: 'low-power' })
    available = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    available = false
  }
  return available
}
