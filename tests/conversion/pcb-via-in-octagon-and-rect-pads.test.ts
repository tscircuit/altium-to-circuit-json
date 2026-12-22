import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { parseAltiumPcbDoc } from "altiumts"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

test("detects via-in-pad for octagonal and normalized rectangular SMD pads", () => {
  const convertPadAndVia = ({
    padFields,
    viaX,
    viaY,
  }: {
    padFields: string
    viaX: string
    viaY: string
  }) => {
    const document = parseAltiumPcbDoc(
      [
        "|RECORD=Board",
        "|RECORD=Net|NAME=GND",
        "|RECORD=Component|ID=0|LAYER=TOP|X=100mil|Y=100mil|SOURCEDESIGNATOR=U1",
        `|RECORD=Pad|NAME=1|COMPONENT=0|NET=0|LAYER=TOP|X=100mil|Y=100mil|XSIZE=100mil|YSIZE=50mil|HOLESIZE=0mil|${padFields}`,
        `|RECORD=Via|NET=0|X=${viaX}|Y=${viaY}|DIAMETER=4mil|HOLESIZE=2mil|STARTLAYER=TOP|ENDLAYER=BOTTOM`,
      ].join("\n"),
    )
    const circuitJson = convertAltiumPcbDocToCircuitJson(document)
    return cju(circuitJson).pcb_board.list()[0]
  }

  expect(
    convertPadAndVia({
      padFields: "SHAPE=OCTAGONAL",
      viaX: "135mil",
      viaY: "120mil",
    })?.is_via_in_pad_allowed,
  ).toBe(true)
  expect(
    convertPadAndVia({
      padFields: "SHAPE=OCTAGONAL",
      viaX: "148mil",
      viaY: "123mil",
    })?.is_via_in_pad_allowed,
  ).toBeUndefined()

  for (const shape of ["RECTANGULAR", "SQUARE", "ROUNDED_RECTANGLE"]) {
    expect(
      convertPadAndVia({
        padFields: `SHAPE=${shape}|CRPCT=50`,
        viaX: "100mil",
        viaY: "100mil",
      })?.is_via_in_pad_allowed,
    ).toBe(true)
  }
})
