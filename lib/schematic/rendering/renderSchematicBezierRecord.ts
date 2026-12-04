import { getSchematicRecordPoints } from "altiumts"
import type { AnyCircuitElement, SchematicPath } from "circuit-json"
import { SCHEMATIC_SHEET_ID } from "../document"
import { scalePoint } from "../geometry"
import { approximateBezier } from "./approximateBezier"
import type { PrimitiveRenderOptions } from "./types"

export function renderSchematicBezierRecord({
  color,
  context,
  index,
  record,
  strokeWidth,
}: PrimitiveRenderOptions): AnyCircuitElement[] | undefined {
  if (record.recordKind !== "5") return undefined
  const controlPoints = getSchematicRecordPoints(record)
  if (controlPoints.length < 2) return []
  const points = approximateBezier(controlPoints).map((point) =>
    scalePoint(point, context.scale),
  )
  return [
    {
      type: "schematic_path",
      schematic_path_id: `schematic_bezier_altium_${index}`,
      schematic_sheet_id: SCHEMATIC_SHEET_ID,
      points,
      stroke_width: strokeWidth,
      stroke_color: color,
      is_filled: false,
      is_dashed: false,
    } satisfies SchematicPath,
  ]
}
