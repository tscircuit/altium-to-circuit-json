import type { AltiumRecord } from "altiumts"
import type { SchematicContext } from "../document"

export function getFontFamily(
  record: AltiumRecord,
  context: SchematicContext,
): string {
  const rawFontId = record.getCaseInsensitive("FONTID")
  const parsedFontId =
    rawFontId !== undefined && rawFontId.trim() !== ""
      ? Number(rawFontId)
      : Number.NaN
  const fontId = Number.isFinite(parsedFontId)
    ? Math.max(Math.round(parsedFontId), 1)
    : 1
  return context.sheetRecord?.getDecoded(`FONTNAME${fontId}`) ?? "Arial"
}
