import { normalizeAltiumAngle } from "altiumts"
import type { PcbHole } from "circuit-json"
import { milsToMillimeters } from "../geometry"
import { getRotatedHoleOffset } from "./getRotatedHoleOffset"
import { isSlottedThroughHolePad } from "./isSlottedThroughHolePad"
import { normalizeShape } from "./normalizeShape"
import type { ThroughHolePadConversionOptions } from "./types"

const ALTIUM_SQUARE_HOLE_TYPE = 1

export function convertNonPlatedPadHole({
  geometry,
  holeDiameter,
  id,
  record,
  x,
  y,
}: Pick<
  ThroughHolePadConversionOptions,
  "geometry" | "holeDiameter" | "id" | "record" | "x" | "y"
>): PcbHole {
  const holeOffset = getRotatedHoleOffset(geometry)
  const holeX = x + milsToMillimeters(holeOffset.x)
  const holeY = y + milsToMillimeters(holeOffset.y)
  const ccwRotationDegrees = normalizeAltiumAngle(
    geometry.ccwRotationDegrees + geometry.holeCcwRotationDegrees,
  )

  if (isSlottedThroughHolePad({ geometry, record })) {
    const holeWidth = milsToMillimeters(
      Math.max(geometry.slotLengthMils, geometry.holeSizeMils),
    )
    const slot = {
      type: "pcb_hole" as const,
      pcb_hole_id: `pcb_hole_${id}`,
      hole_width: holeWidth,
      hole_height: holeDiameter,
      x: holeX,
      y: holeY,
    }
    return ccwRotationDegrees === 0
      ? { ...slot, hole_shape: "pill" }
      : {
          ...slot,
          hole_shape: "rotated_pill",
          ccw_rotation: ccwRotationDegrees,
        }
  }

  const isSquareHole =
    record.getNumber("HOLETYPE") === ALTIUM_SQUARE_HOLE_TYPE ||
    normalizeShape(geometry.holeShape) === "SQUARE"
  if (isSquareHole && ccwRotationDegrees % 90 === 0) {
    return {
      type: "pcb_hole",
      pcb_hole_id: `pcb_hole_${id}`,
      hole_shape: "rect",
      hole_width: holeDiameter,
      hole_height: holeDiameter,
      x: holeX,
      y: holeY,
    }
  }

  return {
    type: "pcb_hole",
    pcb_hole_id: `pcb_hole_${id}`,
    hole_shape: "circle",
    hole_diameter: holeDiameter,
    x: holeX,
    y: holeY,
  }
}
