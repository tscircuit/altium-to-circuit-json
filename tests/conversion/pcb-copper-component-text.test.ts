import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { parseAltiumPcbDoc } from "altiumts"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

test("resolves component special strings and visibility flags on owned copper-layer Text records", () => {
  const pcbText = [
    "|RECORD=Board|VERSION=5.0",
    "|RECORD=Component|ID=0|SOURCEDESIGNATOR=J1|SOURCECOMMENT=CONN-USB|NAMEON=TRUE|COMMENTON=FALSE|LAYER=TOP|X=0mil|Y=0mil",
    "|RECORD=Component|ID=1|SOURCEDESIGNATOR=J2|SOURCECOMMENT=HDR|NAMEON=FALSE|COMMENTON=TRUE|LAYER=BOTTOM|X=500mil|Y=0mil",
    "|RECORD=Text|COMPONENT=0|LAYER=TOP|X=10mil|Y=20mil|TEXT=.Designator|DESIGNATOR=TRUE",
    "|RECORD=Text|COMPONENT=0|LAYER=TOP|X=10mil|Y=40mil|TEXT=.Comment|COMMENT=TRUE",
    "|RECORD=Text|COMPONENT=0|LAYER=TOP|X=10mil|Y=60mil|TEXT=.Layer_Name",
    "|RECORD=Text|COMPONENT=1|LAYER=BOTTOM|X=510mil|Y=20mil|TEXT=J2|DESIGNATOR=TRUE",
  ].join("\n")

  const circuitJson = convertAltiumPcbDocToCircuitJson(
    parseAltiumPcbDoc(pcbText),
  )
  const copperTexts = cju(circuitJson).pcb_copper_text.list()

  expect(
    copperTexts.map((item) => ({
      text: item.text,
      layer: item.layer,
      pcb_component_id: item.pcb_component_id,
    })),
  ).toEqual([
    {
      text: "J1",
      layer: "top",
      pcb_component_id: "pcb_component_altium_0",
    },
    {
      text: "Top Layer",
      layer: "top",
      pcb_component_id: "pcb_component_altium_0",
    },
  ])
})
