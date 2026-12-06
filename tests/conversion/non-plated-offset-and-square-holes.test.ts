import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { parseAltiumPcbDoc } from "altiumts"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

test("applies rotated drill offsets and square hole shapes on non-plated through-hole pads", () => {
  const pcbText = [
    "|RECORD=Board|VERSION=5.0",
    "|RECORD=Pad|NAME=NPTH1|LAYER=MULTILAYER|X=200mil|Y=200mil|XSIZE=100mil|YSIZE=100mil|SHAPE=ROUND|HOLESIZE=40mil|LAYER0HOLEXOFFSET=20mil|LAYER0HOLEYOFFSET=10mil|ROTATION=90|PLATED=FALSE",
    "|RECORD=Pad|NAME=NPTH2|LAYER=MULTILAYER|X=400mil|Y=200mil|XSIZE=100mil|YSIZE=100mil|SHAPE=ROUND|HOLESIZE=40mil|HOLETYPE=2|HOLESHAPE=SLOT|SLOTLENGTH=100mil|LAYER0HOLEXOFFSET=30mil|ROTATION=180|PLATED=FALSE",
    "|RECORD=Pad|NAME=NPTH3|LAYER=MULTILAYER|X=300mil|Y=300mil|XSIZE=100mil|YSIZE=100mil|SHAPE=ROUND|HOLESIZE=50mil|HOLETYPE=1|HOLESHAPE=SQUARE|ROTATION=90|PLATED=FALSE",
  ].join("\n")

  const circuitJson = convertAltiumPcbDocToCircuitJson(
    parseAltiumPcbDoc(pcbText),
  )
  const holes = cju(circuitJson).pcb_hole.list()

  expect(holes).toHaveLength(3)
  expect(holes[0]?.hole_shape).toBe("circle")
  if (holes[0]?.hole_shape === "circle") {
    expect(holes[0].hole_diameter).toBeCloseTo(1.016, 4)
    expect(holes[0].x).toBeCloseTo(4.826, 4)
    expect(holes[0].y).toBeCloseTo(5.588, 4)
  }

  expect(holes[1]?.hole_shape).toBe("rotated_pill")
  if (holes[1]?.hole_shape === "rotated_pill") {
    expect(holes[1].ccw_rotation).toBe(180)
    expect(holes[1].x).toBeCloseTo(9.398, 4)
    expect(holes[1].y).toBeCloseTo(5.08, 4)
  }

  expect(holes[2]?.hole_shape).toBe("rect")
  if (holes[2]?.hole_shape === "rect") {
    expect(holes[2].hole_width).toBeCloseTo(1.27, 4)
    expect(holes[2].hole_height).toBeCloseTo(1.27, 4)
    expect(holes[2].x).toBeCloseTo(7.62, 4)
    expect(holes[2].y).toBeCloseTo(7.62, 4)
  }
})
