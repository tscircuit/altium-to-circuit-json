import type {
  AnyCircuitElement,
  SchematicArc,
  SchematicPath,
} from "circuit-json"
import {
  applyToPoint,
  compose,
  rotateDEG,
  scale,
  translate,
} from "transformation-matrix"
import { SCHEMATIC_SHEET_ID } from "../document"
import {
  getCoordinateOrFallback,
  getLocation,
  scaleLength,
  scalePoint,
} from "../geometry"
import type { PrimitiveRenderOptions } from "./types"

export function renderSchematicArcRecord({
  color,
  context,
  index,
  record,
  strokeWidth,
}: PrimitiveRenderOptions): AnyCircuitElement[] | undefined {
  if (record.recordKind !== "11" && record.recordKind !== "12") {
    return undefined
  }
  const center = getLocation(record)
  if (!center) return []
  const radiusX = getCoordinateOrFallback({
    record,
    key: "RADIUS",
    fallback: 1,
  })
  const radiusY =
    record.recordKind === "12"
      ? getCoordinateOrFallback({
          record,
          key: "SECONDARYRADIUS",
          fallback: radiusX,
        })
      : radiusX
  const startAngleDegrees = Number(record.getCaseInsensitive("STARTANGLE") ?? 0)
  const rawEndAngleDegrees = Number(
    record.getCaseInsensitive("ENDANGLE") ?? 360,
  )
  const normalizedSweepDegrees =
    (((rawEndAngleDegrees - startAngleDegrees) % 360) + 360) % 360
  const ccwSweepDegrees =
    normalizedSweepDegrees === 0 ? 360 : normalizedSweepDegrees

  if (Math.abs(radiusX - radiusY) >= 0.0001) {
    const segmentCount = Math.max(8, Math.ceil(ccwSweepDegrees / 7.5))
    const points = Array.from({ length: segmentCount + 1 }, (_, stepIndex) => {
      const ccwAngleDegrees =
        startAngleDegrees + (ccwSweepDegrees * stepIndex) / segmentCount
      const unitCircleToAltiumArc = compose(
        translate(center.x, center.y),
        scale(radiusX, radiusY),
        rotateDEG(ccwAngleDegrees),
      )
      return scalePoint(
        applyToPoint(unitCircleToAltiumArc, { x: 1, y: 0 }),
        context.scale,
      )
    })
    return [
      {
        type: "schematic_path",
        schematic_path_id: `schematic_elliptical_arc_altium_${index}`,
        schematic_sheet_id: SCHEMATIC_SHEET_ID,
        points,
        stroke_width: strokeWidth,
        stroke_color: color,
        is_filled: false,
        is_dashed: false,
      } satisfies SchematicPath,
    ]
  }

  return [
    {
      type: "schematic_arc",
      schematic_arc_id: `schematic_arc_altium_${index}`,
      schematic_sheet_id: SCHEMATIC_SHEET_ID,
      center: scalePoint(center, context.scale),
      radius: scaleLength(radiusX, context.scale),
      start_angle_degrees: startAngleDegrees,
      end_angle_degrees:
        normalizedSweepDegrees === 0
          ? startAngleDegrees + 360
          : rawEndAngleDegrees,
      direction: "counterclockwise",
      stroke_width: strokeWidth,
      color,
      is_dashed: false,
    } satisfies SchematicArc,
  ]
}
