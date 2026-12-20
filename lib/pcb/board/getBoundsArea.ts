import type { AltiumBounds } from "altiumts"

export function getBoundsArea(bounds: AltiumBounds): number {
  const width = Math.max(0, bounds.maxX - bounds.minX)
  const height = Math.max(0, bounds.maxY - bounds.minY)
  return width * height
}
