import {
  getAltiumPcbLayerAliasKey,
  getPcbRegionGeometry,
  type AltiumRegionRecord,
} from "altiumts"
import type { PcbSolderPastePolygon } from "circuit-json"
import { toMillimeterPoint } from "../geometry"
import type { PcbConversionContext } from "../model"

/** Converts native Altium mil contours to right-handed board-world mm
 * (+X right, +Y up, +Z above). Contour vertices are points.
 */
export function convertPcbSolderPasteRegion({
  record,
  recordIndex,
  context,
}: {
  record: AltiumRegionRecord
  recordIndex: number
  context: PcbConversionContext
}): PcbSolderPastePolygon | undefined {
  const layer = getAltiumPcbLayerAliasKey(record.layer ?? "")
  if (layer !== "TOPPASTE" && layer !== "BOTTOMPASTE") return undefined
  if (record.getBoolean("KEEPOUT") || record.regionKind !== "COPPER")
    return undefined
  const geometry = getPcbRegionGeometry(record)
  const points = geometry.outline.points.map(toMillimeterPoint)
  if (points.length < 3) return undefined
  const holes = geometry.holes.map((hole) => hole.points.map(toMillimeterPoint))
  return {
    type: "pcb_solder_paste",
    pcb_solder_paste_id: `pcb_solder_paste_region_altium_${recordIndex}`,
    layer: layer === "BOTTOMPASTE" ? "bottom" : "top",
    shape: "polygon",
    points,
    ...(holes.length ? { holes } : {}),
    ...(context.options.includeComponents === false
      ? {}
      : {
          pcb_component_id: context.componentContext.getPcbComponentId(record),
        }),
  }
}
