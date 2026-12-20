export function toHex(colorChannel: number): string {
  const clamped = Number.isFinite(colorChannel)
    ? Math.min(255, Math.max(0, Math.round(colorChannel)))
    : 0
  return clamped.toString(16).padStart(2, "0")
}
