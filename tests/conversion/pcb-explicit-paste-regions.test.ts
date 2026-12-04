import { expect, test } from "bun:test"
import { parseAltiumPcbDoc } from "altiumts"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

test("paste-only regions retain their side and contour without creating copper", () => {
  const document = parseAltiumPcbDoc(
    [
      "|RECORD=Board|SHEETWIDTH=200mil|SHEETHEIGHT=200mil",
      "|RECORD=Region|LAYER=TOPPASTE|REGIONKIND=COPPER|KIND0=0|VX0=10mil|VY0=10mil|KIND1=0|VX1=90mil|VY1=10mil|KIND2=0|VX2=90mil|VY2=70mil|KIND3=0|VX3=10mil|VY3=70mil|KIND4=0|VX4=10mil|VY4=10mil",
      "|RECORD=Region|LAYER=BOTTOMPASTE|REGIONKIND=COPPER|KIND0=0|VX0=110mil|VY0=10mil|KIND1=0|VX1=190mil|VY1=10mil|KIND2=0|VX2=190mil|VY2=70mil|KIND3=0|VX3=110mil|VY3=70mil|KIND4=0|VX4=110mil|VY4=10mil",
    ].join("\n"),
  )
  const output = convertAltiumPcbDocToCircuitJson(document)
  const paste = output.filter((element) => element.type === "pcb_solder_paste")
  expect(paste.map((aperture) => aperture.layer)).toEqual(["top", "bottom"])
  expect(paste[0]).toMatchObject({
    shape: "polygon",
    points: expect.arrayContaining([
      { x: 0.254, y: 0.254 },
      { x: 2.286, y: 1.778 },
    ]),
  })
  expect(
    output.filter(
      (element) =>
        element.type === "pcb_smtpad" || element.type === "pcb_copper_pour",
    ),
  ).toHaveLength(0)
})
