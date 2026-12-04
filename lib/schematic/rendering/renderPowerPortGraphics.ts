import type {
  AnyCircuitElement,
  SchematicCircle,
  SchematicPath,
} from "circuit-json"
import { SCHEMATIC_SHEET_ID } from "../document"
import { scaleLength, scalePoint } from "../geometry"
import { createPowerPortLine } from "./createPowerPortLine"
import { getPowerPortPoint } from "./getPowerPortPoint"
import { renderGroundPowerPortGraphics } from "./renderGroundPowerPortGraphics"
import { renderOffSheetConnectorGraphics } from "./renderOffSheetConnectorGraphics"
import type { PowerPortGeometry, RenderedPowerPortGraphics } from "./types"

export function renderPowerPortGraphics({
  color,
  index,
  powerPortGeometry,
  scale,
  style,
  isCrossSheetConnector = false,
}: {
  color: string
  index: number
  powerPortGeometry: PowerPortGeometry
  scale: number
  style: number
  isCrossSheetConnector?: boolean
}): RenderedPowerPortGraphics {
  if (isCrossSheetConnector) {
    return renderOffSheetConnectorGraphics({
      color,
      index,
      powerPortGeometry,
      scale,
      style,
    })
  }
  const groundGraphics = renderGroundPowerPortGraphics({
    color,
    index,
    powerPortGeometry,
    scale,
    style,
  })
  if (groundGraphics) return groundGraphics

  const { location } = powerPortGeometry
  const lineOptions = { color, index, scale }
  const elements: AnyCircuitElement[] = []
  if (style === 0) {
    elements.push(
      createPowerPortLine({
        ...lineOptions,
        end: getPowerPortPoint({ ...powerPortGeometry, along: 4 }),
        start: location,
        suffix: "power_port_stem",
      }),
      {
        type: "schematic_circle",
        schematic_circle_id: `schematic_power_port_circle_altium_${index}`,
        schematic_sheet_id: SCHEMATIC_SHEET_ID,
        center: scalePoint(
          getPowerPortPoint({ ...powerPortGeometry, along: 7 }),
          scale,
        ),
        radius: scaleLength(3, scale),
        stroke_width: 0.1,
        color,
        is_filled: false,
        is_dashed: false,
      } satisfies SchematicCircle,
    )
    return { elements, labelDistance: 14 }
  }
  if (style === 2 || style === 10) {
    elements.push(
      createPowerPortLine({
        ...lineOptions,
        end: getPowerPortPoint({ ...powerPortGeometry, along: 8 }),
        start: location,
        suffix: "power_port_stem",
      }),
      createPowerPortLine({
        ...lineOptions,
        end: getPowerPortPoint({ ...powerPortGeometry, along: 8, across: 5 }),
        start: getPowerPortPoint({
          ...powerPortGeometry,
          along: 8,
          across: -5,
        }),
        suffix: "power_port_bar",
      }),
    )
    return { elements, labelDistance: 12 }
  }
  if (style === 3) {
    const wavePoints = Array.from({ length: 9 }, (_, pointIndex) => {
      const t = pointIndex / 8
      const across = -6 + t * 12
      const along = 6 + Math.sin(t * Math.PI * 2) * 2
      return getPowerPortPoint({ ...powerPortGeometry, along, across })
    })
    elements.push(
      createPowerPortLine({
        ...lineOptions,
        end: getPowerPortPoint({ ...powerPortGeometry, along: 6 }),
        start: location,
        suffix: "power_port_stem",
      }),
      {
        type: "schematic_path",
        schematic_path_id: `schematic_power_port_wave_altium_${index}`,
        schematic_sheet_id: SCHEMATIC_SHEET_ID,
        points: wavePoints.map((point) => scalePoint(point, scale)),
        stroke_width: 0.1,
        stroke_color: color,
        is_filled: false,
        is_dashed: false,
      } satisfies SchematicPath,
    )
    return { elements, labelDistance: 14 }
  }
  elements.push({
    type: "schematic_path",
    schematic_path_id: `schematic_power_port_altium_${index}`,
    schematic_sheet_id: SCHEMATIC_SHEET_ID,
    points: [
      location,
      getPowerPortPoint({ ...powerPortGeometry, along: 10, across: -5 }),
      getPowerPortPoint({ ...powerPortGeometry, along: 10, across: 5 }),
      location,
    ].map((point) => scalePoint(point, scale)),
    stroke_width: 0.1,
    stroke_color: color,
    fill_color: color,
    is_filled: true,
    is_dashed: false,
  } satisfies SchematicPath)
  return { elements, labelDistance: 14 }
}
