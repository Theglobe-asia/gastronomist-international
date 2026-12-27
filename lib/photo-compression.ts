import sharp from "sharp"

// Always validate and re-encode on the server, including browser-optimised files.
// Retry from the original bytes to avoid accumulating compression artifacts.
export async function compressPhoto(raw: Buffer) {
  const source = sharp(raw, { limitInputPixels: 24000000, failOn: "error" })
  const meta = await source.metadata()
  if (
    !["png", "jpeg", "webp"].includes(meta.format || "") ||
    (meta.pages || 1) !== 1
  )
    throw Error("invalid")
  for (const [size, quality] of [
    [1600, 84],
    [1440, 77],
    [1200, 73],
    [960, 70],
    [760, 65],
    [512, 60],
    [360, 56],
  ]) {
    const bytes = await source
      .clone()
      .rotate()
      .resize({
        width: size,
        height: size,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality })
      .toBuffer()
    if (bytes.length <= 160000) return bytes
  }
  throw Error("invalid")
}
