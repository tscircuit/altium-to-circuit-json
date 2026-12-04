import { type AltiumPoint, getCcwSweepDegrees } from "altiumts"
import {
  applyToPoint,
  compose,
  rotateDEG,
  translate,
} from "transformation-matrix"

/** Approximate an Altium schematic pie wedge as a closed polyline starting and ending at center. */
export function approximatePie({
  center,
  radius,
  startAngleDegrees,
  endAngleDegrees,
}: {
  center: AltiumPoint
  radius: number
  startAngleDegrees: number
  endAngleDegrees: number
}): AltiumPoint[] {
  const sweepDegrees = getCcwSweepDegrees(startAngleDegrees, endAngleDegrees)
  const stepCount = Math.max(8, Math.ceil((Math.abs(sweepDegrees) / 360) * 48))
  const arcPoints = Array.from({ length: stepCount + 1 }, (_, stepIndex) => {
    const angleDegrees =
      startAngleDegrees + (sweepDegrees * stepIndex) / stepCount
    const pieRayToSchematicTransform = compose(
      translate(center.x, center.y),
      rotateDEG(angleDegrees),
    )
    return applyToPoint(pieRayToSchematicTransform, { x: radius, y: 0 })
  })
  return [center, ...arcPoints, center]
}
