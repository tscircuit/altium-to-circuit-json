import { type AltiumPadRecord, getAltiumPcbPadGeometry } from "altiumts"
import {
  applyToPoint,
  compose,
  rotateDEG,
  translate,
} from "transformation-matrix"
import { isRectangularShape, normalizeShape } from "../pads"
import { isPointInsidePill } from "./isPointInsidePill"

/**
 * Tests an Altium-space point against one surface pad. Coordinates are mils,
 * +X is right, +Y is up, and pcbToPadTransform maps board points to pad-local
 * points before the shape test.
 */
export function isPointInsidePad(
  point: { x: number; y: number },
  pad: AltiumPadRecord,
): boolean {
  const geometry = getAltiumPcbPadGeometry({
    record: pad,
    useRequestedLayerGeometry: true,
  })
  const pcbToPadTransform = compose(
    rotateDEG(-geometry.ccwRotationDegrees),
    translate(-geometry.xMils, -geometry.yMils),
  )
  const padPoint = applyToPoint(pcbToPadTransform, point)
  const halfWidth = geometry.widthMils / 2
  const halfHeight = geometry.heightMils / 2
  const shape = normalizeShape(geometry.shape)

  if (["CIRCLE", "OVAL", "ROUND"].includes(shape)) {
    return isPointInsidePill({ halfHeight, halfWidth, point: padPoint })
  }
  if (shape.includes("OCTAGON")) {
    const chamfer = Math.min(geometry.widthMils, geometry.heightMils) / 4
    return (
      Math.abs(padPoint.x) <= halfWidth &&
      Math.abs(padPoint.y) <= halfHeight &&
      Math.abs(padPoint.x) + Math.abs(padPoint.y) <=
        halfWidth + halfHeight - chamfer
    )
  }
  if (!isRectangularShape(shape)) {
    return false
  }

  const cornerRadius = Math.min(
    geometry.cornerRadiusMils,
    halfWidth,
    halfHeight,
  )
  const cornerX = Math.max(Math.abs(padPoint.x) - halfWidth + cornerRadius, 0)
  const cornerY = Math.max(Math.abs(padPoint.y) - halfHeight + cornerRadius, 0)
  return Math.hypot(cornerX, cornerY) <= cornerRadius
}
