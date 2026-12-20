import type { AltiumRecord } from "altiumts"
import type { SchematicContext } from "../document"

export function getFontSize(
  record: AltiumRecord,
  context: SchematicContext,
): number {
  const rawFontId = record.getCaseInsensitive("FONTID")
  const parsedFontId =
    rawFontId !== undefined && rawFontId.trim() !== ""
      ? Number(rawFontId)
      : Number.NaN
  const fontId = Number.isFinite(parsedFontId)
    ? Math.max(Math.round(parsedFontId), 1)
    : 1
  const rawSize = context.sheetRecord?.getCaseInsensitive(`SIZE${fontId}`)
  const parsedSize =
    rawSize !== undefined && rawSize.trim() !== ""
      ? Number(rawSize)
      : Number.NaN
  return Number.isFinite(parsedSize) ? Math.max(parsedSize, 1) : 9
}
