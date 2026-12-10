// Generates the `srcset` widths used by the responsive <img> tags.
// Run with `bun run images` after adding or replacing a source image.
import { readdirSync, renameSync } from 'node:fs'
import { basename, dirname, extname, resolve } from 'node:path'
import sharp from 'sharp'

const ROOT = resolve(import.meta.dir, '..')

// Match the CSS widths in the components: 288px gallery thumbs, ~660px hero, 48px logos.
const TARGETS: Record<string, number[]> = {
  'public/images/experience': [640, 1280],
  'public/images/companies': [96],
  'public/images/brand': [640, 1280],
}

// Screenshots are exported with a drop shadow baked into their transparent
// margin. Crop to the opaque window so the pages render without a second
// shadow inside our own cards.
const TRIM_DIRS = new Set(['public/images/experience'])
const PROBE_WIDTH = 200
const CONTENT_ALPHA = 250

async function trimScreenshot(source: string) {
  const probe = sharp(source)
  const { width, height } = await probe.metadata()
  if (!width || !height) return

  const { data, info } = await probe
    .resize({ width: PROBE_WIDTH })
    .raw()
    .toBuffer({ resolveWithObject: true })

  // No alpha channel means no shadow margin to crop away.
  if (info.channels < 4) return

  let minX = info.width
  let minY = info.height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const alpha = data[(y * info.width + x) * info.channels + 3]
      if (alpha < CONTENT_ALPHA) continue
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }

  if (maxX < 0) return

  const scale = width / info.width
  // Fully opaque sources (no shadow margin) round to just past the edge.
  const left = Math.round(minX * scale)
  const top = Math.round(minY * scale)
  const cropWidth = Math.min(Math.round((maxX - minX + 1) * scale), width)
  const cropHeight = Math.min(Math.round((maxY - minY + 1) * scale), height)

  // Already trimmed, so re-running the script does nothing.
  if (left === 0 && top === 0 && cropWidth >= width && cropHeight >= height)
    return

  const trimmed = `${source}.trim.webp`
  await sharp(source)
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .webp({ quality: 90 })
    .toFile(trimmed)
  renameSync(trimmed, source)
}

for (const [dir, widths] of Object.entries(TARGETS)) {
  for (const file of readdirSync(resolve(ROOT, dir), {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!file.isFile() || extname(file.name) !== '.webp') continue
    if (/\.\d+w\.webp$/.test(file.name)) continue

    const source = resolve(file.parentPath, file.name)
    if (TRIM_DIRS.has(dir)) await trimScreenshot(source)

    const image = sharp(source)
    const { width } = await image.metadata()
    const stem = basename(file.name, extname(file.name))

    for (const target of widths) {
      if (!width || target >= width) continue
      await image
        .clone()
        .resize({ width: target })
        .webp({ quality: 80, effort: 5 })
        .toFile(resolve(dirname(source), `${stem}.${target}w.webp`))
    }
  }
}
