import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { parseAltiumPcbDoc } from "altiumts"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

test("preserves non-zero drill offsets on plated circular and oval through-hole pads", () => {
  const pcbText = [
    "|RECORD=Board|VERSION=5.0",
    "|RECORD=Pad|NAME=1|LAYER=MULTILAYER|X=200mil|Y=150mil|XSIZE=100mil|YSIZE=100mil|SHAPE=ROUND|HOLESIZE=40mil|LAYER0HOLEXOFFSET=20mil|LAYER0HOLEYOFFSET=0mil|ROTATION=90|PLATED=TRUE",
    "|RECORD=Pad|NAME=2|LAYER=MULTILAYER|X=400mil|Y=150mil|XSIZE=120mil|YSIZE=60mil|SHAPE=ROUND|HOLESIZE=30mil|LAYER0HOLEXOFFSET=25mil|LAYER0HOLEYOFFSET=-5mil|ROTATION=180|PLATED=TRUE",
  ].join("\n")

  const circuitJson = convertAltiumPcbDocToCircuitJson(
    parseAltiumPcbDoc(pcbText),
  )
  const platedHoles = cju(circuitJson).pcb_plated_hole.list()

  expect(platedHoles).toHaveLength(2)
  expect(platedHoles[0]?.shape).toBe("circular_hole_with_rect_pad")
  if (platedHoles[0]?.shape === "circular_hole_with_rect_pad") {
    expect(platedHoles[0].rect_pad_width).toBeCloseTo(2.54, 4)
    expect(platedHoles[0].rect_pad_height).toBeCloseTo(2.54, 4)
    expect(platedHoles[0].rect_border_radius).toBeCloseTo(1.27, 4)
    expect(platedHoles[0].rect_ccw_rotation).toBe(90)
    expect(platedHoles[0].hole_offset_x).toBeCloseTo(0, 4)
    expect(platedHoles[0].hole_offset_y).toBeCloseTo(0.508, 4)
  }

  expect(platedHoles[1]?.shape).toBe("circular_hole_with_rect_pad")
  if (platedHoles[1]?.shape === "circular_hole_with_rect_pad") {
    expect(platedHoles[1].rect_pad_width).toBeCloseTo(3.048, 4)
    expect(platedHoles[1].rect_pad_height).toBeCloseTo(1.524, 4)
    expect(platedHoles[1].rect_border_radius).toBeCloseTo(0.762, 4)
    expect(platedHoles[1].rect_ccw_rotation).toBe(180)
    expect(platedHoles[1].hole_offset_x).toBeCloseTo(-0.635, 4)
    expect(platedHoles[1].hole_offset_y).toBeCloseTo(0.127, 4)
  }
})
