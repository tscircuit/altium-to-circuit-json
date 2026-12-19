import { expect, test } from "bun:test"
import type { AltiumArcRecord, AltiumDimensionRecord } from "altiumts"
import { getPcbDimensionProjection } from "../../lib/pcb/annotations/getPcbDimensionProjection"
import { getArcPoints } from "../../lib/pcb/board/getArcPoints"
import { isClosedPath } from "../../lib/pcb/board/isClosedPath"
import { normalizeRotationDegrees } from "../../lib/pcb/cadModels/rotation/normalizeRotationDegrees"
import { altiumColorToCss } from "../../lib/schematic/text/altiumColorToCss"
import { wrapSchematicText } from "../../lib/schematic/text/wrapSchematicText"

test("altiumColorToCss falls back on empty or whitespace strings instead of returning black", () => {
  expect(altiumColorToCss("", "#1f2937")).toBe("#1f2937")
  expect(altiumColorToCss("   ", "#1f2937")).toBe("#1f2937")
  expect(altiumColorToCss("0", "#1f2937")).toBe("#000000")
  expect(altiumColorToCss("255", "#1f2937")).toBe("#ff0000")
})

test("wrapSchematicText ignores empty leading/trailing whitespace tokens when wrapping", () => {
  const lines = wrapSchematicText({
    text: "alpha beta gamma ",
    maximumWidth: 1.0,
    fontSize: 0.2,
    fontFamily: "sans-serif",
  })
  expect(lines.length).toBeGreaterThan(1)
  for (const line of lines) {
    expect(line).toBe(line.trim())
  }

  const leadingSpaceLines = wrapSchematicText({
    text: "  alpha   beta   gamma  ",
    maximumWidth: 0.6,
    fontSize: 0.2,
    fontFamily: "sans-serif",
  })
  expect(leadingSpaceLines).toEqual(["alpha", "beta", "gamma"])
})

test("isClosedPath rejects degenerate 1-, 2-, and 3-point paths", () => {
  expect(isClosedPath([{ x: 0, y: 0 }])).toBe(false)
  expect(
    isClosedPath([
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]),
  ).toBe(false)
  expect(
    isClosedPath([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 0, y: 0 },
    ]),
  ).toBe(false)
  expect(
    isClosedPath([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 0 },
    ]),
  ).toBe(true)
})

test("getArcPoints returns empty array for negative or non-finite radii", () => {
  const negativeArc = {
    center: { x: 0, y: 0 },
    radiusMils: -10,
    startAngle: 0,
    endAngle: 90,
  } as unknown as AltiumArcRecord
  expect(getArcPoints(negativeArc)).toEqual([])

  const infiniteArc = {
    center: { x: 0, y: 0 },
    radiusMils: Number.POSITIVE_INFINITY,
    startAngle: 0,
    endAngle: 90,
  } as unknown as AltiumArcRecord
  expect(getArcPoints(infiniteArc)).toEqual([])
})

test("getPcbDimensionProjection returns undefined for non-finite endpoints", () => {
  const badDimension = {
    start: { x: Number.NaN, y: 0 },
    end: { x: 100, y: 0 },
    getNumber: () => 0,
  } as unknown as AltiumDimensionRecord
  expect(getPcbDimensionProjection(badDimension)).toBeUndefined()
})

test("normalizeRotationDegrees avoids negative zero and guards non-finite angles", () => {
  expect(Object.is(normalizeRotationDegrees(-1e-12), 0)).toBe(true)
  expect(Object.is(normalizeRotationDegrees(0), 0)).toBe(true)
  expect(normalizeRotationDegrees(Number.NaN)).toBe(0)
  expect(normalizeRotationDegrees(Number.POSITIVE_INFINITY)).toBe(0)
})
