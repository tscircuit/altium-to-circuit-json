import { describe, expect, test } from "bun:test"
import type { AltiumRecord } from "altiumts"
import { getBoundsArea } from "../../lib/pcb/board/getBoundsArea"
import { removeClosingPoint } from "../../lib/pcb/geometry/removeClosingPoint"
import type { SchematicContext } from "../../lib/schematic/document"
import { getFontFamily } from "../../lib/schematic/text/getFontFamily"
import { getFontSize } from "../../lib/schematic/text/getFontSize"
import { toHex } from "../../lib/schematic/text/toHex"

const makeMockRecord = (fields: Record<string, string>): AltiumRecord =>
  ({
    getCaseInsensitive: (key: string) => fields[key.toUpperCase()],
    getDecoded: (key: string) => fields[key.toUpperCase()],
  }) as unknown as AltiumRecord

describe("schematic font and color helpers", () => {
  test("getFontSize falls back to font 1 and size 9 for non-numeric or blank values", () => {
    const sheetRecord = makeMockRecord({ SIZE1: "12", SIZE2: "abc", SIZE3: "" })
    const context = { sheetRecord } as unknown as SchematicContext

    expect(getFontSize(makeMockRecord({ FONTID: "abc" }), context)).toBe(12)
    expect(getFontSize(makeMockRecord({ FONTID: "2" }), context)).toBe(9)
    expect(getFontSize(makeMockRecord({ FONTID: "3" }), context)).toBe(9)
  })

  test("getFontFamily falls back to FONTNAME1 when FONTID is non-numeric", () => {
    const sheetRecord = makeMockRecord({ FONTNAME1: "Times New Roman" })
    const context = { sheetRecord } as unknown as SchematicContext

    expect(getFontFamily(makeMockRecord({ FONTID: "abc" }), context)).toBe(
      "Times New Roman",
    )
  })

  test("toHex clamps and rounds out-of-range, fractional, and non-finite channels", () => {
    expect(toHex(-5)).toBe("00")
    expect(toHex(300)).toBe("ff")
    expect(toHex(127.6)).toBe("80")
    expect(toHex(Number.NaN)).toBe("00")
    expect(toHex(15)).toBe("0f")
  })
})

describe("PCB geometry and bounds helpers", () => {
  test("removeClosingPoint preserves a single-point array", () => {
    const single = [{ x: 10, y: 20 }]
    expect(
      removeClosingPoint({ points: single, maxEndpointGapMils: 0.01 }),
    ).toEqual(single)
  })

  test("getBoundsArea returns 0 for inverted or empty bounds", () => {
    expect(getBoundsArea({ minX: 10, maxX: 0, minY: 10, maxY: 0 })).toBe(0)
    expect(
      getBoundsArea({
        minX: Number.POSITIVE_INFINITY,
        maxX: Number.NEGATIVE_INFINITY,
        minY: Number.POSITIVE_INFINITY,
        maxY: Number.NEGATIVE_INFINITY,
      }),
    ).toBe(0)
    expect(getBoundsArea({ minX: 0, maxX: 10, minY: 0, maxY: 5 })).toBe(50)
  })
})
