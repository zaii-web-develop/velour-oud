import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import ffmpegPath from 'ffmpeg-static'

if (!ffmpegPath) {
  throw new Error('ffmpeg-static binary not found')
}

const root = process.cwd()
const inputVideo = path.join(root, 'public', 'raw-video', 'hero.mp4')
const desktopDir = path.join(root, 'public', 'frames', 'desktop')
const mobileDir = path.join(root, 'public', 'frames', 'mobile')
const manifestPath = path.join(root, 'public', 'frames', 'manifest.json')

if (!existsSync(inputVideo)) {
  throw new Error(`Input video not found: ${inputVideo}`)
}

for (const dir of [desktopDir, mobileDir]) {
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
}

console.log('Extracting desktop frames (24fps, 1920px, WebP q=78)...')
execFileSync(
  ffmpegPath,
  [
    '-y',
    '-i',
    inputVideo,
    '-vf',
    'fps=24,scale=1920:-2:flags=lanczos',
    '-c:v',
    'libwebp',
    '-quality',
    '78',
    '-compression_level',
    '4',
    path.join(desktopDir, 'frame_%04d.webp'),
  ],
  { stdio: 'inherit' }
)

console.log('Extracting mobile frames (18fps, 960px, WebP q=72)...')
execFileSync(
  ffmpegPath,
  [
    '-y',
    '-i',
    inputVideo,
    '-vf',
    'fps=18,scale=960:-2:flags=lanczos',
    '-c:v',
    'libwebp',
    '-quality',
    '72',
    '-compression_level',
    '4',
    path.join(mobileDir, 'frame_%04d.webp'),
  ],
  { stdio: 'inherit' }
)

const desktopFrames = readdirSync(desktopDir).filter((f) => f.endsWith('.webp'))
const mobileFrames = readdirSync(mobileDir).filter((f) => f.endsWith('.webp'))

const manifest = {
  aspectRatio: 16 / 9,
  source: '/raw-video/hero.mp4',
  desktop: {
    basePath: '/frames/desktop',
    frameCount: desktopFrames.length,
    fps: 24,
  },
  mobile: {
    basePath: '/frames/mobile',
    frameCount: mobileFrames.length,
    fps: 18,
  },
}

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
console.log(
  `Done! Desktop: ${desktopFrames.length} frames, Mobile: ${mobileFrames.length} frames -> ${manifestPath}`
)
