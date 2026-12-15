// Resizes every photo in public/images to 1200 px wide and writes a WebP twin.
// Usage: npm run images
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const dir = path.resolve('public/images')
const files = (await readdir(dir)).filter((file) => /\.(jpe?g|png)$/i.test(file))

let before = 0
let after = 0

for (const file of files) {
  const input = path.join(dir, file)
  // Read into a Buffer first: sharp cannot always open its own input on OneDrive.
  const buffer = await readFile(input)
  const meta = await sharp(buffer).metadata()
  const width = Math.min(meta.width ?? 1200, 1200)

  const jpeg = await sharp(buffer)
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer()

  const webp = await sharp(jpeg).webp({ quality: 76 }).toBuffer()

  await writeFile(input, jpeg)
  await writeFile(input.replace(/\.(jpe?g|png)$/i, '.webp'), webp)

  before += buffer.length
  after += jpeg.length + webp.length
  console.log(`[images] ${file}: ${Math.round(buffer.length / 1024)} kB → ${Math.round(jpeg.length / 1024)} kB + webp ${Math.round(webp.length / 1024)} kB`)
}

console.log(`[images] total ${Math.round(before / 1024)} kB → ${Math.round(after / 1024)} kB`)
