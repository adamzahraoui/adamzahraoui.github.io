type WebGLTier = 'unavailable' | 'low' | 'standard'

let tier: WebGLTier | undefined

/** Probe once when a desktop experience is first requested. */
export function webGLTier() {
  if (tier !== undefined) return tier
  try {
    const context = document.createElement('canvas').getContext('webgl2', { powerPreference: 'low-power' })
    if (!context) return (tier = 'unavailable')
    const info = context.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
    tier =
      /swiftshader|llvmpipe|software rasterizer/i.test(renderer) ||
      navigator.hardwareConcurrency <= 6 ||
      memory <= 4
        ? 'low'
        : 'standard'
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    tier = 'unavailable'
  }
  return tier
}
