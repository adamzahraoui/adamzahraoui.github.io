import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('../assets/portrait-source.png', import.meta.url))
const output = (name) => fileURLToPath(new URL('../public/images/' + name, import.meta.url))

for (const width of [480, 800, 1120]) {
  execFileSync('magick', [
    source,
    '-strip',
    '-resize',
    `${width}x${width}`,
    '-quality',
    '85',
    output(`hero-portrait-${width}.webp`),
  ])
}

// Trace the outside of this headshot against its white studio background.
// The edge inset keeps backdrop pixels out of the antialiased browser mask.
const size = 640
const pixels = execFileSync('magick', [source, '-resize', `${size}x${size}`, '-depth', '8', 'rgb:-'], {
  maxBuffer: 2 * 1024 * 1024,
})
const left = []
const right = []
for (let y = 0; y < size; y++) {
  let first = -1
  let last = -1
  for (let x = 1; x < size - 1; x++) {
    const pixel = (y * size + x) * 3
    if (Math.min(pixels[pixel], pixels[pixel + 1], pixels[pixel + 2]) >= 218) continue
    if (first === -1) first = x
    last = x
  }
  if (last - first < 4) continue
  const row = y === size - 1 ? size : y
  left.push(`${first + 1} ${row}`)
  right.push(`${last - 1} ${row}`)
}

writeFileSync(
  output('hero-portrait-matte.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><polygon points="${[...left, ...right.reverse()].join(' ')}"/></svg>\n`,
)
