/**
 * Resizes an uploaded image file to a clean square avatar data URL (256x256 JPEG)
 * so profile photos stay compact for fast uploads and storage.
 */
export function compressAvatarFile(file, maxSize = 256, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP).'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read selected image file.'))
    reader.onload = (e) => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image file.'))
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = maxSize
        canvas.height = maxSize
        const ctx = canvas.getContext('2d')

        // Center-crop square thumbnail
        const side = Math.min(img.width, img.height)
        const sx = (img.width - side) / 2
        const sy = (img.height - side) / 2

        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, maxSize, maxSize)
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}
