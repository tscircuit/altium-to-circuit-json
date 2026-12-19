import { normalizeAltiumAngle } from "altiumts"

export function normalizeRotationDegrees(angle: number): number {
  if (!Number.isFinite(angle)) return 0
  const normalized = normalizeAltiumAngle(angle)
  const nearestInteger = Math.round(normalized)
  const snapped =
    Math.abs(normalized - nearestInteger) < 1e-10
      ? nearestInteger % 360
      : normalized
  return snapped === 0 ? 0 : snapped
}
