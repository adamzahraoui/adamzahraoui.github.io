const wave = (index: number) => {
  const k = index / 15
  return `M-90 ${320 + 98 * k} C145 ${474 - k * 147} 247 ${112 - k * 31} 575 ${102 + k * 165} S889 ${142 + k * 70} 982 ${81 + k * 228}`
}
const aperture = Array.from({ length: 16 }, (_, index) => wave(index))

export function Aperture() {
  return (
    <svg className="aperture" viewBox="0 0 800 520" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="aperture-trace" x1="70" x2="790" y1="450" y2="75" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4c78ff" stopOpacity="0" />
          <stop offset=".23" stopColor="#3d6eff" stopOpacity=".45" />
          <stop offset=".53" stopColor="#78a8ff" stopOpacity=".9" />
          <stop offset=".78" stopColor="#84d6ff" stopOpacity=".46" />
          <stop offset="1" stopColor="#587aff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="aperture-ribbon">
        {aperture.map((path, index) => (
          <path
            key={path}
            d={path}
            stroke="url(#aperture-trace)"
            strokeWidth={index === 7 ? 2 : 0.8}
            opacity={index === 7 ? 1 : 0.38 + (index % 3) * 0.09}
          />
        ))}
      </g>
    </svg>
  )
}
