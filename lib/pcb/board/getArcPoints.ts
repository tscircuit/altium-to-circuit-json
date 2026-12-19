import {
  type AltiumArcRecord,
  type AltiumPoint,
  approximateAltiumArc,
} from "altiumts"

export function getArcPoints(record: AltiumArcRecord): AltiumPoint[] {
  const center = record.center
  const radius = record.radiusMils
  if (
    !center ||
    radius === undefined ||
    !Number.isFinite(radius) ||
    radius <= 0
  )
    return []
  return approximateAltiumArc({
    center,
    radius,
    startAngleDegrees: record.startAngle,
    endAngleDegrees: record.endAngle,
  })
}
