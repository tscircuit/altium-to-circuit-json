import type { AltiumPadRecord } from "altiumts"
import type { PcbSmtPad, PcbSolderPaste } from "circuit-json"
import { milsToMillimeters } from "../geometry"

/** Derives paste in right-handed board-world mm (+X right, +Y up, +Z above).
 * Centers are points; radii and expansions are lengths, invariant under placement.
 */
export function convertPcbPadSolderPaste({
  pad,
  record,
  recordIndex,
}: {
  pad: PcbSmtPad
  record: AltiumPadRecord
  recordIndex: number
}): PcbSolderPaste | undefined {
  if (pad.shape === "polygon") return undefined
  const margin =
    record.getDecoded("PASTEMASKEXPANSIONMODE")?.toUpperCase() === "RULE"
      ? 0
      : milsToMillimeters(record.pasteMaskExpansionMils ?? 0)
  const base = {
    type: "pcb_solder_paste" as const,
    pcb_solder_paste_id: `pcb_solder_paste_altium_${recordIndex}`,
    pcb_smtpad_id: pad.pcb_smtpad_id,
    pcb_component_id: pad.pcb_component_id,
    x: pad.x,
    y: pad.y,
    layer: pad.layer,
  }
  if (pad.shape === "circle") {
    const radius = pad.radius + margin
    if (radius <= 0) return undefined
    return { ...base, shape: "circle", radius }
  }
  const width = pad.width + 2 * margin
  const height = pad.height + 2 * margin
  if (width <= 0 || height <= 0) return undefined
  if (pad.shape === "pill" || pad.shape === "rotated_pill") {
    const radius = Math.min(
      Math.max(pad.radius + margin, 0),
      width / 2,
      height / 2,
    )
    return pad.shape === "pill"
      ? { ...base, shape: "pill", width, height, radius }
      : {
          ...base,
          shape: "rotated_pill",
          width,
          height,
          radius,
          ccw_rotation: pad.ccw_rotation,
        }
  }
  const cornerRadius = pad.corner_radius ?? pad.rect_border_radius ?? 0
  const corner_radius = Math.min(
    Math.max(cornerRadius + margin, 0),
    width / 2,
    height / 2,
  )
  return pad.shape === "rect"
    ? { ...base, shape: "rect", width, height, corner_radius }
    : {
        ...base,
        shape: "rotated_rect",
        width,
        height,
        corner_radius,
        ccw_rotation: pad.ccw_rotation,
      }
}
