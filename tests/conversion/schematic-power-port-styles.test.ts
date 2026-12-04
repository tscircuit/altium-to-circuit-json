import { expect, test } from "bun:test"
import { parseAltiumSchDoc } from "altiumts"
import type {
  SchematicCircle,
  SchematicNetLabel,
  SchematicPath,
} from "circuit-json"
import { convertAltiumSchDocToCircuitJson } from "../../lib"
import { renderPowerPortGraphics } from "../../lib/schematic/rendering"
import { TI_EVM_REFERENCE_FILENAMES } from "../../scripts/references/reference-manifest"
import { readReferenceBytes } from "../helpers/read-reference"

test("maps GOST ground/earth power port styles and omits power symbols on off-sheet connectors", () => {
  const doc = parseAltiumSchDoc(
    [
      "|RECORD=31",
      "|RECORD=17|Location.X=100|Location.Y=100|Orientation=3|Style=4|Text=PGND",
      "|RECORD=17|Location.X=140|Location.Y=100|Orientation=3|Style=5|Text=AGND",
      "|RECORD=17|Location.X=180|Location.Y=100|Orientation=3|Style=8|Text=GOST_GND",
      "|RECORD=17|Location.X=220|Location.Y=100|Orientation=3|Style=6|Text=EARTH",
      "|RECORD=17|Location.X=260|Location.Y=100|Orientation=3|Style=9|Text=ISO_GND",
      "|RECORD=17|Location.X=300|Location.Y=100|Orientation=1|Style=2|Text=VCC",
      "|RECORD=17|Location.X=340|Location.Y=100|Orientation=1|Style=10|Text=GOST_VCC",
      "|RECORD=17|Location.X=380|Location.Y=100|Orientation=0|IsCrossSheetConnector=T|Text=PGOOD",
      "|RECORD=17|Location.X=420|Location.Y=100|Orientation=2|Style=1|IsCrossSheetConnector=T|Text=COMP",
    ].join("\n"),
  )

  const elements = convertAltiumSchDocToCircuitJson(doc, {
    schematicUnitScale: 0.1,
    centerOnSchematicSheet: false,
  })
  const labels = elements.filter(
    (element): element is SchematicNetLabel =>
      element.type === "schematic_net_label",
  )

  const symbolByText = Object.fromEntries(
    labels.map((label) => [label.text, label.symbol_name]),
  )

  expect(symbolByText.PGND).toBe("ground_down")
  expect(symbolByText.AGND).toBe("ground_down")
  expect(symbolByText.GOST_GND).toBe("ground_down")
  expect(symbolByText.EARTH).toBe("tilted_ground_down")
  expect(symbolByText.ISO_GND).toBe("tilted_ground_down")
  expect(symbolByText.VCC).toBe("vcc_up")
  expect(symbolByText.GOST_VCC).toBe("vcc_up")
  expect(symbolByText.PGOOD).toBeUndefined()
  expect(symbolByText.COMP).toBeUndefined()
})

test("renders TI LM5155EVM-FLY GOST earth ISO_GND and off-sheet connectors accurately", async () => {
  const source = await readReferenceBytes(
    TI_EVM_REFERENCE_FILENAMES.lm5155EvmFly.schematic,
  )
  const elements = convertAltiumSchDocToCircuitJson(parseAltiumSchDoc(source))
  const labels = elements.filter(
    (element): element is SchematicNetLabel =>
      element.type === "schematic_net_label",
  )

  const isoGndLabels = labels.filter((label) => label.text === "ISO_GND")
  expect(isoGndLabels).toHaveLength(5)
  for (const label of isoGndLabels) {
    expect(label.symbol_name).toBe("tilted_ground_down")
  }

  const offSheetLabels = labels.filter((label) =>
    ["PGOOD", "COMP", "SS", "FB"].includes(label.text),
  )
  expect(offSheetLabels).toHaveLength(9)
  for (const label of offSheetLabels) {
    expect(label.symbol_name).toBeUndefined()
  }
})

test("renderPowerPortGraphics closes signal-ground triangles and distinguishes Circle, Wave, GOST, and Off-Sheet styles", () => {
  const geometry = {
    location: { x: 100, y: 100 },
    direction: { x: 0, y: -1 },
    perpendicular: { x: 1, y: 0 },
  }

  const signalGround = renderPowerPortGraphics({
    color: "#000000",
    index: 1,
    powerPortGeometry: geometry,
    scale: 0.1,
    style: 5,
  })
  const trianglePath = signalGround.elements.find(
    (element): element is SchematicPath => element.type === "schematic_path",
  )
  expect(trianglePath).toBeDefined()
  expect(trianglePath?.points).toHaveLength(4)
  expect(trianglePath?.points[0]).toEqual(trianglePath?.points[3])

  const circlePort = renderPowerPortGraphics({
    color: "#000000",
    index: 2,
    powerPortGeometry: geometry,
    scale: 0.1,
    style: 0,
  })
  const circle = circlePort.elements.find(
    (element): element is SchematicCircle =>
      element.type === "schematic_circle",
  )
  expect(circle).toBeDefined()
  expect(circle?.is_filled).toBe(false)

  const gostGround = renderPowerPortGraphics({
    color: "#000000",
    index: 3,
    powerPortGeometry: geometry,
    scale: 0.1,
    style: 8,
  })
  expect(
    gostGround.elements.filter((element) => element.type === "schematic_line"),
  ).toHaveLength(4)

  const gostEarth = renderPowerPortGraphics({
    color: "#000000",
    index: 4,
    powerPortGeometry: geometry,
    scale: 0.1,
    style: 9,
  })
  expect(
    gostEarth.elements.filter((element) => element.type === "schematic_line"),
  ).toHaveLength(5)

  const gostBar = renderPowerPortGraphics({
    color: "#000000",
    index: 5,
    powerPortGeometry: geometry,
    scale: 0.1,
    style: 10,
  })
  expect(
    gostBar.elements.filter((element) => element.type === "schematic_line"),
  ).toHaveLength(2)

  const offSheetLeft = renderPowerPortGraphics({
    color: "#000000",
    index: 6,
    powerPortGeometry: {
      location: { x: 100, y: 100 },
      direction: { x: 1, y: 0 },
      perpendicular: { x: 0, y: 1 },
    },
    scale: 0.1,
    style: 0,
    isCrossSheetConnector: true,
  })
  expect(
    offSheetLeft.elements.filter(
      (element) => element.type === "schematic_path",
    ),
  ).toHaveLength(2)
})
