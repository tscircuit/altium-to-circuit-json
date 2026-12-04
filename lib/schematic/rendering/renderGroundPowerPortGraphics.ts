import type { SchematicPath } from "circuit-json"
import { SCHEMATIC_SHEET_ID } from "../document"
import { scalePoint } from "../geometry"
import { createPowerPortLine } from "./createPowerPortLine"
import { getPowerPortPoint } from "./getPowerPortPoint"
import type { PowerPortGeometry, RenderedPowerPortGraphics } from "./types"

export function renderGroundPowerPortGraphics({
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
}): RenderedPowerPortGraphics | undefined {
  const { location } = powerPortGeometry
  const lineOptions = { color, index, scale }
  if (style === 5) {
    const leftCorner = getPowerPortPoint({
      ...powerPortGeometry,
      along: 4,
      across: -7,
    })
    return {
      elements: [
        createPowerPortLine({
          ...lineOptions,
          end: getPowerPortPoint({ ...powerPortGeometry, along: 4 }),
          start: location,
          suffix: "power_port_stem",
        }),
        {
          type: "schematic_path",
          schematic_path_id: `schematic_power_port_altium_${index}`,
          schematic_sheet_id: SCHEMATIC_SHEET_ID,
          points: [
            leftCorner,
            getPowerPortPoint({ ...powerPortGeometry, along: 4, across: 7 }),
            getPowerPortPoint({ ...powerPortGeometry, along: 12 }),
            leftCorner,
          ].map((point) => scalePoint(point, scale)),
          stroke_width: 0.1,
          stroke_color: color,
          is_filled: false,
          is_dashed: false,
        } satisfies SchematicPath,
      ],
      labelDistance: 16,
    }
  }
  if (style === 4 || style === 8) {
    return {
      elements: [
        createPowerPortLine({
          ...lineOptions,
          end: getPowerPortPoint({ ...powerPortGeometry, along: 4 }),
          start: location,
          suffix: "power_port_stem",
        }),
        ...[
          { along: 4, halfWidth: 7 },
          { along: 8, halfWidth: 4.5 },
          { along: 12, halfWidth: 2 },
        ].map(({ along, halfWidth }, lineIndex) =>
          createPowerPortLine({
            ...lineOptions,
            end: getPowerPortPoint({
              ...powerPortGeometry,
              along,
              across: halfWidth,
            }),
            start: getPowerPortPoint({
              ...powerPortGeometry,
              along,
              across: -halfWidth,
            }),
            suffix: `power_port_ground_${lineIndex}`,
          }),
        ),
      ],
      labelDistance: 16,
    }
  }
  if (style === 6 || style === 9) {
    return {
      elements: [
        createPowerPortLine({
          ...lineOptions,
          end: getPowerPortPoint({ ...powerPortGeometry, along: 4 }),
          start: location,
          suffix: "power_port_stem",
        }),
        createPowerPortLine({
          ...lineOptions,
          end: getPowerPortPoint({ ...powerPortGeometry, along: 4, across: 7 }),
          start: getPowerPortPoint({
            ...powerPortGeometry,
            along: 4,
            across: -7,
          }),
          suffix: "power_port_chassis_bar",
        }),
        ...[
          { from: -7, to: -9 },
          { from: 0, to: -2 },
          { from: 7, to: 5 },
        ].map(({ from, to }, lineIndex) =>
          createPowerPortLine({
            ...lineOptions,
            end: getPowerPortPoint({
              ...powerPortGeometry,
              along: 9,
              across: to,
            }),
            start: getPowerPortPoint({
              ...powerPortGeometry,
              along: 4,
              across: from,
            }),
            suffix: `power_port_chassis_${lineIndex}`,
          }),
        ),
      ],
      labelDistance: 14,
    }
  }
  return undefined
}
