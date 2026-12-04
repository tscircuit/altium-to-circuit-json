import type { AnyCircuitElement, SchematicPath } from "circuit-json"
import { SCHEMATIC_SHEET_ID } from "../document"
import { scalePoint } from "../geometry"
import { getPowerPortPoint } from "./getPowerPortPoint"
import type { PowerPortGeometry, RenderedPowerPortGraphics } from "./types"

export function renderOffSheetConnectorGraphics({
  color,
  index,
  powerPortGeometry,
  scale,
  style,
}: {
  color: string
  index: number
  powerPortGeometry: PowerPortGeometry
  scale: number
  style: number
}): RenderedPowerPortGraphics {
  const pointsInward = style === 0
  const elements: AnyCircuitElement[] = [0, 4].map((offset, chevronIndex) => {
    const tipAlong = pointsInward ? offset : offset + 4
    const wingAlong = pointsInward ? offset + 4 : offset
    return {
      type: "schematic_path",
      schematic_path_id: `schematic_power_port_offsheet_${index}_${chevronIndex}`,
      schematic_sheet_id: SCHEMATIC_SHEET_ID,
      points: [
        getPowerPortPoint({
          ...powerPortGeometry,
          along: wingAlong,
          across: -4,
        }),
        getPowerPortPoint({ ...powerPortGeometry, along: tipAlong }),
        getPowerPortPoint({
          ...powerPortGeometry,
          along: wingAlong,
          across: 4,
        }),
      ].map((point) => scalePoint(point, scale)),
      stroke_width: 0.1,
      stroke_color: color,
      is_filled: false,
      is_dashed: false,
    } satisfies SchematicPath
  })
  return { elements, labelDistance: 12 }
}
