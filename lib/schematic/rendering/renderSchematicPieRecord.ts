import type { AnyCircuitElement, SchematicPath } from "circuit-json"
import { SCHEMATIC_SHEET_ID } from "../document"
import { getCoordinateOrFallback, getLocation, scalePoint } from "../geometry"
import { altiumColorToCss } from "../text"
import { approximatePie } from "./approximatePie"
import type { PrimitiveRenderOptions } from "./types"

export function renderSchematicPieRecord({
  color,
  context,
  index,
  record,
  strokeWidth,
}: PrimitiveRenderOptions): AnyCircuitElement[] | undefined {
  if (record.recordKind !== "9") return undefined
  const center = getLocation(record)
  if (!center) return []
  const radius = Math.abs(
    getCoordinateOrFallback({ record, key: "RADIUS", fallback: 1 }),
  )
  const startAngleDegrees = Number(record.getCaseInsensitive("STARTANGLE") ?? 0)
  const endAngleDegrees = Number(record.getCaseInsensitive("ENDANGLE") ?? 360)
  const points = approximatePie({
    center,
    radius,
    startAngleDegrees,
    endAngleDegrees,
  }).map((point) => scalePoint(point, context.scale))
  return [
    {
      type: "schematic_path",
      schematic_path_id: `schematic_pie_altium_${index}`,
      schematic_sheet_id: SCHEMATIC_SHEET_ID,
      points,
      stroke_width: strokeWidth,
      stroke_color: color,
      fill_color: altiumColorToCss(
        record.getCaseInsensitive("AREACOLOR"),
        "#ffffff",
      ),
      is_filled: record.getBoolean("ISSOLID") === true,
      is_dashed: false,
    } satisfies SchematicPath,
  ]
}
