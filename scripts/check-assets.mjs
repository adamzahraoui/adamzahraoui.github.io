#!/usr/bin/env node
/**
 * Fails the build when a local asset referenced by the content is missing.
 *
 * It scans content, image-bearing components, and `index.html` for paths that point under `public/`, then checks that each
 * file exists. Absolute URLs are stripped first, so production origins such as
 * `https://adamzahraoui.me/images/...` are not mistaken for local paths.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sources = [
  'src/data/portfolio.ts',
  'src/sections/Editorial.tsx',
  'src/sections/Hero.tsx',
  'src/features/HeroPortrait.tsx',
  'src/index.css',
  'index.html',
]
const requiredPublicFiles = [
  '/CNAME',
  '/.well-known/security.txt',
  '/robots.txt',
  '/sitemap.xml',
  '/favicon.svg',
  '/images/akira-social.jpg',
]

const ASSET_PATTERN = /(?<![.\w])\/[^\s'",<>]+\.(?:png|jpe?g|webp|svg|pdf|html|json|txt|xml|webmanifest)/gi

const referenced = new Map()

for (const file of sources) {
  const text = readFileSync(join(root, file), 'utf8').replace(/https?:\/\/[^\s'"<>]+/g, '')

  for (const match of text.matchAll(ASSET_PATTERN)) {
    const publicPath = match[0].split(/[?#]/)[0]
    const origin = referenced.get(publicPath) ?? new Set()
    origin.add(file)
    referenced.set(publicPath, origin)
  }
}

// The sitemap lists pages that must exist on disk, so verify its URLs too.
const sitemap = readFileSync(join(root, 'public', 'sitemap.xml'), 'utf8')
for (const match of sitemap.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/g)) {
  const publicPath = match[1].replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0]
  if (publicPath.startsWith('/')) {
    const origin = referenced.get(publicPath) ?? new Set()
    origin.add('public/sitemap.xml')
    referenced.set(publicPath, origin)
  }
}

for (const publicPath of requiredPublicFiles) {
  if (!referenced.has(publicPath)) {
    referenced.set(publicPath, new Set(['required public file']))
  }
}

const missing = []

for (const [publicPath, files] of referenced) {
  if (!existsSync(join(root, 'public', publicPath))) {
    missing.push(`${publicPath} (referenced in ${[...files].join(', ')})`)
  }
}

if (missing.length > 0) {
  console.error('check-assets: missing local asset(s)')
  for (const entry of missing) console.error(`  ✗ ${entry}`)
  console.error('  Fix the path or add the file under public/.')
  process.exit(1)
}

console.log(`check-assets: ${referenced.size} local asset reference(s) OK`)
