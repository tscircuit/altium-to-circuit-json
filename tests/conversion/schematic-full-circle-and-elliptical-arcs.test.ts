import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { any_circuit_element } from "circuit-json"
import { convertAltiumToCircuitJson } from "../../lib"
import { convertSchematicArcToPath } from "../../lib/schematic/rendering/convertSchematicArcToPath"

test("preserves 360-degree full-circle schematic arcs and SECONDARYRADIUS elliptical arcs", () => {
  const schematicSource = [
    "|HEADER=Protel for Windows - Schematic Capture Ascii File Version 5.0|",
    "|RECORD=31|FONTIDCOUNT=1|SIZE1=10|FONTNAME1=Times New Roman|SYSTEMFONT=1|BORDERON=T|CUSTOMX=1000|CUSTOMY=800|USECUSTOMSHEET=T|",
    "|RECORD=11|LOCATION.X=200|LOCATION.Y=200|RADIUS=25|STARTANGLE=90|ENDANGLE=90|LINEWIDTH=1|COLOR=128|",
    "|RECORD=12|LOCATION.X=400|LOCATION.Y=200|RADIUS=40|SECONDARYRADIUS=15|STARTANGLE=0|ENDANGLE=180|LINEWIDTH=1|COLOR=128|",
  ].join("\n")

  const circuitJson = convertAltiumToCircuitJson(schematicSource)
  const schematicArcs = cju(circuitJson).schematic_arc.list()
  expect(schematicArcs).toHaveLength(1)
  const [fullCircleArc] = schematicArcs
  if (!fullCircleArc) throw new Error("Expected one circular schematic_arc")
  expect(any_circuit_element.safeParse(fullCircleArc).success).toBe(true)
  expect(fullCircleArc.start_angle_degrees).toBe(90)
  expect(fullCircleArc.end_angle_degrees).toBe(450)
  expect(
    convertSchematicArcToPath(fullCircleArc).points.length,
  ).toBeGreaterThan(40)

  const schematicPaths = cju(circuitJson).schematic_path.list()
  expect(schematicPaths).toHaveLength(1)
  const [ellipticalArcPath] = schematicPaths
  if (!ellipticalArcPath) {
    throw new Error("Expected one elliptical schematic_path")
  }
  expect(any_circuit_element.safeParse(ellipticalArcPath).success).toBe(true)
  const xs = ellipticalArcPath.points.map((point) => point.x)
  const ys = ellipticalArcPath.points.map((point) => point.y)
  const spanX = Math.max(...xs) - Math.min(...xs)
  const spanY = Math.max(...ys) - Math.min(...ys)
  expect(spanX / spanY).toBeCloseTo((40 * 2) / 15, 2)
})
