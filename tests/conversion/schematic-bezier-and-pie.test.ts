import { expect, test } from "bun:test"
import { parseAltiumSchDoc } from "altiumts"
import type { SchematicPath } from "circuit-json"
import { convertAltiumSchDocToCircuitJson } from "../../lib"

function createAsciiSchDoc(records: string[]): string {
  return [
    "|HEADER=Protel for Windows - Schematic Capture Ascii File Version 5.0|",
    "|RECORD=31|FONTIDCOUNT=1|SIZE1=10|FONTNAME1=Times New Roman|USEMBCS=T|ISBOC=T|HOTSPOTGRIDON=T|HOTSPOTGRIDSIZE=4|SHEETSTYLE=4|SYSTEMFONT=1|BORDERON=T|CUSTOMX=1000|CUSTOMY=800|USECUSTOMSHEET=T|",
    ...records,
    "",
  ].join("\n")
}

test("converts standalone Altium schematic Bezier (RECORD=5) and Pie (RECORD=9) primitives", () => {
  const doc = parseAltiumSchDoc(
    createAsciiSchDoc([
      "|RECORD=5|OWNERINDEX=0|INDEXINSHEET=0|OWNERPARTID=-1|LINEWIDTH=2|COLOR=16711680|LOCATIONCOUNT=7|X1=100|Y1=200|X2=110|Y2=230|X3=130|Y3=230|X4=140|Y4=200|X5=150|Y5=170|X6=170|Y6=170|X7=180|Y7=200|",
      "|RECORD=9|OWNERINDEX=0|INDEXINSHEET=1|OWNERPARTID=-1|LOCATION.X=300|LOCATION.Y=200|RADIUS=40|STARTANGLE=0|ENDANGLE=90|LINEWIDTH=1|COLOR=128|AREACOLOR=65535|ISSOLID=T|",
    ]),
  )

  const circuitJson = convertAltiumSchDocToCircuitJson(doc)
  const paths = circuitJson.filter(
    (element): element is SchematicPath => element.type === "schematic_path",
  )

  const bezierPath = paths.find((path) =>
    path.schematic_path_id.includes("bezier"),
  )
  if (!bezierPath) throw new Error("Expected bezier schematic_path")
  expect(bezierPath.points.length).toBeGreaterThanOrEqual(30)
  expect(bezierPath.is_filled).toBe(false)
  expect(bezierPath.stroke_color).toBe("#0000ff")
  const firstBezierPoint = bezierPath.points[0]
  const lastBezierPoint = bezierPath.points[bezierPath.points.length - 1]
  if (!firstBezierPoint || !lastBezierPoint) {
    throw new Error("Expected bezier endpoints")
  }
  expect(firstBezierPoint.x).toBeLessThan(lastBezierPoint.x)

  const piePath = paths.find((path) => path.schematic_path_id.includes("pie"))
  if (!piePath) throw new Error("Expected pie schematic_path")
  expect(piePath.points.length).toBeGreaterThanOrEqual(10)
  expect(piePath.is_filled).toBe(true)
  expect(piePath.fill_color).toBe("#ffff00")
  expect(piePath.points[0]).toEqual(piePath.points[piePath.points.length - 1])
})

test("preserves owned Bezier curves in custom Altium schematic component bodies", () => {
  const doc = parseAltiumSchDoc(
    createAsciiSchDoc([
      "|RECORD=1|LIBREFERENCE=CustomWave|COMPONENTDESCRIPTION=Wave Block|PARTCOUNT=2|DISPLAYMODECOUNT=1|INDEXINSHEET=0|OWNERPARTID=-1|LOCATION.X=400|LOCATION.Y=300|CURRENTPARTID=1|",
      "|RECORD=34|OWNERINDEX=1|INDEXINSHEET=-1|OWNERPARTID=-1|LOCATION.X=400|LOCATION.Y=330|COLOR=8388608|FONTID=1|TEXT=X1|NAME=Designator|",
      "|RECORD=2|OWNERINDEX=1|OWNERPARTID=1|FORMALTYPE=1|ELECTRICAL=4|PINCONGLOMERATE=58|PINLENGTH=20|LOCATION.X=380|LOCATION.Y=300|NAME=1|DESIGNATOR=1|",
      "|RECORD=2|OWNERINDEX=1|OWNERPARTID=1|FORMALTYPE=1|ELECTRICAL=4|PINCONGLOMERATE=56|PINLENGTH=20|LOCATION.X=420|LOCATION.Y=300|NAME=2|DESIGNATOR=2|",
      "|RECORD=5|OWNERINDEX=1|INDEXINSHEET=0|OWNERPARTID=1|LINEWIDTH=1|COLOR=128|LOCATIONCOUNT=4|X1=380|Y1=300|X2=390|Y2=320|X3=410|Y3=280|X4=420|Y4=300|",
      "|RECORD=13|OWNERINDEX=1|INDEXINSHEET=1|OWNERPARTID=1|LINEWIDTH=1|COLOR=128|LOCATION.X=380|LOCATION.Y=285|CORNER.X=420|CORNER.Y=285|",
      "|RECORD=13|OWNERINDEX=1|INDEXINSHEET=2|OWNERPARTID=1|LINEWIDTH=1|COLOR=128|LOCATION.X=380|LOCATION.Y=315|CORNER.X=420|CORNER.Y=315|",
    ]),
  )

  const circuitJson = convertAltiumSchDocToCircuitJson(doc)
  const bezierPath = circuitJson.find(
    (element): element is SchematicPath =>
      element.type === "schematic_path" &&
      element.schematic_path_id.includes("bezier"),
  )

  if (!bezierPath) throw new Error("Expected owned bezier schematic_path")
  expect(bezierPath.schematic_component_id).toBeDefined()
  expect(bezierPath.points.length).toBeGreaterThanOrEqual(16)
})
