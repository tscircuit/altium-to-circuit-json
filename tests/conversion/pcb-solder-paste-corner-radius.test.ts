import { beforeAll, expect, test } from "bun:test"
import "bun-match-svg"
import { parseAltiumPcbDoc } from "altiumts"
import { convertCircuitJsonToPcbSvg } from "circuit-to-svg-rounded-paste"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

const document = parseAltiumPcbDoc(
  [
    "|RECORD=Board|SHEETWIDTH=650mil|SHEETHEIGHT=200mil",
    "|RECORD=Pad|NAME=1|LAYER=TOP|X=100mil|Y=100mil|XSIZE=80mil|YSIZE=60mil|SHAPE=RECTANGLE|LAYER0ALTSHAPE=ROUNDRECT|LAYER0CORNERRADIUS=50",
    "|RECORD=Pad|NAME=2|LAYER=BOTTOM|X=250mil|Y=100mil|XSIZE=80mil|YSIZE=60mil|SHAPE=RECTANGLE|LAYER31ALTSHAPE=ROUNDRECT|LAYER31CORNERRADIUS=50|ROTATION=30",
    "|RECORD=Pad|NAME=3|LAYER=TOP|X=400mil|Y=100mil|XSIZE=80mil|YSIZE=60mil|SHAPE=RECTANGLE|LAYER0ALTSHAPE=ROUNDRECT|LAYER0CORNERRADIUS=0",
    "|RECORD=Pad|NAME=4|LAYER=TOP|X=550mil|Y=100mil|XSIZE=80mil|YSIZE=60mil|SHAPE=RECTANGLE|LAYER0ALTSHAPE=ROUNDRECT|LAYER0CORNERRADIUS=50|PASTEMASKEXPANSIONMODE=Manual|PASTEMASKEXPANSION_MANUAL=-5mil",
  ].join("\n"),
)
const output = convertAltiumPcbDocToCircuitJson(document)

beforeAll(async () => {
  const stencil = output.filter(
    (element) => element.type === "pcb_solder_paste",
  )
  const svg = convertCircuitJsonToPcbSvg(stencil, {
    width: 1000,
    height: 400,
    includeVersion: false,
    showSolderPaste: true,
    viewport: { minX: 0, maxX: 16.5, minY: 0, maxY: 6.6 },
  })
  await expect(
    svg.replace(
      "</svg>",
      '<text x="50" y="360" fill="white" font-size="20">Imported paste: rounded / bottom rotated / zero / inset</text></svg>',
    ),
  ).toMatchSvgSnapshot(import.meta.path)
})

test.failing("rounded Altium SMT pads retain their paste radius and per-pad expansion", () => {
  const paste = output.filter((element) => element.type === "pcb_solder_paste")
  expect(paste).toHaveLength(4)
  expect(paste[0]).toMatchObject({
    shape: "rect",
    layer: "top",
    corner_radius: 0.381,
  })
  expect(paste[1]).toMatchObject({
    shape: "rotated_rect",
    layer: "bottom",
    corner_radius: 0.381,
  })
  expect(paste[2]).toMatchObject({ shape: "rect", corner_radius: 0 })
  expect(Reflect.get(paste[3]!, "corner_radius")).toBeCloseTo(0.254, 8)
  expect(paste.every((aperture) => aperture.pcb_smtpad_id)).toBe(true)
})
