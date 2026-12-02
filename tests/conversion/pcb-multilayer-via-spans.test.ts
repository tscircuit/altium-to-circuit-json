import { expect, test } from "bun:test"
import { parseAltiumPcbDoc } from "altiumts"
import type { PcbVia } from "circuit-json"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

test("expands through-hole, blind, buried, and reverse-ordered via copper spans across intermediate inner layers", () => {
  const source = [
    "|RECORD=Board|VERSION=5.0|KIND0=0|VX0=0mil|VY0=0mil|KIND1=0|VX1=500mil|VY1=0mil|KIND2=0|VX2=500mil|VY2=400mil|KIND3=0|VX3=0mil|VY3=400mil|LAYER1NAME=TOP|LAYER1PREV=0|LAYER1NEXT=2|LAYER1COPTHICK=2.4mil|LAYER2NAME=LYR2_GND|LAYER2PREV=1|LAYER2NEXT=3|LAYER2COPTHICK=1.2mil|LAYER3NAME=LYR3|LAYER3PREV=2|LAYER3NEXT=4|LAYER3COPTHICK=1.2mil|LAYER4NAME=LYR4|LAYER4PREV=3|LAYER4NEXT=5|LAYER4COPTHICK=1.2mil|LAYER5NAME=LYR5_PWR|LAYER5PREV=4|LAYER5NEXT=32|LAYER5COPTHICK=1.2mil|LAYER32NAME=BOTTOM|LAYER32PREV=5|LAYER32NEXT=0|LAYER32COPTHICK=2.4mil",
    "|RECORD=Net|ID=0|NAME=GND",
    "|RECORD=Via|NET=0|X=100mil|Y=100mil|DIAMETER=24mil|HOLESIZE=12mil|STARTLAYER=TOP|ENDLAYER=BOTTOM",
    "|RECORD=Via|NET=0|X=200mil|Y=100mil|DIAMETER=20mil|HOLESIZE=10mil|STARTLAYER=TOP|ENDLAYER=MID2",
    "|RECORD=Via|NET=0|X=300mil|Y=100mil|DIAMETER=20mil|HOLESIZE=10mil|STARTLAYER=MID1|ENDLAYER=MID3",
    "|RECORD=Via|NET=0|X=400mil|Y=100mil|DIAMETER=20mil|HOLESIZE=10mil|STARTLAYER=BOTTOM|ENDLAYER=MID3",
  ].join("\n")

  const document = parseAltiumPcbDoc(source)
  const circuitJson = convertAltiumPcbDocToCircuitJson(document)

  const vias = circuitJson.filter(
    (element): element is PcbVia => element.type === "pcb_via",
  )
  expect(vias).toHaveLength(4)
  expect(vias[0]?.layers).toEqual([
    "top",
    "inner1",
    "inner2",
    "inner3",
    "inner4",
    "bottom",
  ])
  expect(vias[1]?.layers).toEqual(["top", "inner1", "inner2"])
  expect(vias[2]?.layers).toEqual(["inner1", "inner2", "inner3"])
  expect(vias[3]?.layers).toEqual(["inner3", "inner4", "bottom"])
})
