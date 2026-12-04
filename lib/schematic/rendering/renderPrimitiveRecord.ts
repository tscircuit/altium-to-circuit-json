import type { AnyCircuitElement } from "circuit-json"
import { renderSchematicArcRecord } from "./renderSchematicArcRecord"
import { renderSchematicBezierRecord } from "./renderSchematicBezierRecord"
import { renderSchematicEllipseRecord } from "./renderSchematicEllipseRecord"
import { renderSchematicLineRecord } from "./renderSchematicLineRecord"
import { renderSchematicPieRecord } from "./renderSchematicPieRecord"
import { renderSchematicPolylineRecord } from "./renderSchematicPolylineRecord"
import { renderSchematicRectangleRecord } from "./renderSchematicRectangleRecord"
import type { PrimitiveRenderOptions } from "./types"

export function renderPrimitiveRecord(
  options: PrimitiveRenderOptions,
): AnyCircuitElement[] | undefined {
  const polylineElements = renderSchematicPolylineRecord(options)
  if (polylineElements) return polylineElements
  const bezierElements = renderSchematicBezierRecord(options)
  if (bezierElements) return bezierElements
  const lineElements = renderSchematicLineRecord(options)
  if (lineElements) return lineElements
  const rectangleElements = renderSchematicRectangleRecord(options)
  if (rectangleElements) return rectangleElements
  const ellipseElements = renderSchematicEllipseRecord(options)
  if (ellipseElements) return ellipseElements
  const pieElements = renderSchematicPieRecord(options)
  if (pieElements) return pieElements
  return renderSchematicArcRecord(options)
}
