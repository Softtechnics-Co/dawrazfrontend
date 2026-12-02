/**
 * Compresses/resizes an image file in the browser before converting to base64.
 * Fixes: Vercel Serverless Function 413 "FUNCTION_PAYLOAD_TOO_LARGE" error
 * (hard limit ~4.5MB request body, cannot be increased on any plan).
 *
 * Usage:
 *   const base64 = await compressImage(file)   // pass this into your images[] array
 *
 * Resizes to max 1600px on the longest side and re-encodes as JPEG quality 0.8.
 * Typical phone photo (3-8MB) becomes ~150-400KB.
 */
export function compressImage(
  file: File,
  maxDimension = 1600,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()

      img.onload = () => {
        let { width, height } = img

        if (width > height && width > maxDimension) {
          height = Math.round((height * maxDimension) / width)
          width = maxDimension
        } else if (height > maxDimension) {
          width = Math.round((width * maxDimension) / height)
          height = maxDimension
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas context not available'))
          return
        }

        ctx.drawImage(img, 0, 0, width, height)

        // JPEG output regardless of input format — smallest reliable size.
        // If you need transparency (PNG), swap 'image/jpeg' -> 'image/png'
        // but note PNGs compress far less (use only when necessary).
        const base64 = canvas.toDataURL('image/jpeg', quality)
        resolve(base64)
      }

      img.onerror = () => reject(new Error('Failed to load image for compression'))
      img.src = e.target?.result as string
    }

    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Compress multiple files in parallel, with a running total size guard.
 * Throws if total compressed payload would still exceed Vercel's limit,
 * so you get a clear error instead of a silent 413 later.
 */
export async function compressImages(
  files: File[],
  maxDimension = 1600,
  quality = 0.8,
  maxTotalBytes = 4 * 1024 * 1024 // 4MB safety margin under the 4.5MB hard cap
): Promise<string[]> {
  const results = await Promise.all(
    files.map((f) => compressImage(f, maxDimension, quality))
  )

  const totalBytes = results.reduce((sum, b64) => sum + b64.length * 0.75, 0) // base64 -> bytes approx
  if (totalBytes > maxTotalBytes) {
    throw new Error(
      `Images still too large after compression (${(totalBytes / 1024 / 1024).toFixed(1)}MB). Reduce image count or lower quality.`
    )
  }

  return results
}