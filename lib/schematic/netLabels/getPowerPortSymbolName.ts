import type { AltiumSchPowerPortRecord } from "altiumts"
import type { CardinalDirection } from "../geometry"

export function getPowerPortSymbolName(
  record: AltiumSchPowerPortRecord,
  direction: CardinalDirection,
): string | undefined {
  if (record.getBoolean("ISCROSSSHEETCONNECTOR") === true) {
    return undefined
  }
  const style = Math.round(record.getNumber("STYLE") ?? 0)
  if (style === 4 || style === 5 || style === 8) return `ground_${direction}`
  if (style === 6 || style === 9) return `tilted_ground_${direction}`
  return `vcc_${direction}`
}
