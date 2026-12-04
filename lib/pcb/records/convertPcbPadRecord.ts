import type { AltiumPadRecord } from "altiumts"
import type { PcbConversionContext } from "../model"
import { connectPcbPad, convertPcbPad } from "../pads"
import { convertPcbPadSolderPaste } from "../pads/convertPcbPadSolderPaste"

export function convertPcbPadRecord({
  context,
  record,
  recordIndex,
}: {
  context: PcbConversionContext
  record: AltiumPadRecord
  recordIndex: number
}): void {
  const pad = convertPcbPad({
    layerMap: context.layerMap,
    record,
    recordIndex,
  })
  if (!pad) return
  if (pad.type === "pcb_hole") {
    context.elements.push(pad)
    return
  }
  for (const connectedElement of connectPcbPad({
    componentContext: context.componentContext,
    includeComponentOwnership: context.options.includeComponents !== false,
    pad,
    record,
    recordIndex,
  })) {
    context.elements.push(connectedElement)
    if (connectedElement.type === "pcb_smtpad") {
      const paste = convertPcbPadSolderPaste({
        pad: connectedElement,
        record,
        recordIndex,
      })
      if (paste) context.elements.push(paste)
    }
  }
}
