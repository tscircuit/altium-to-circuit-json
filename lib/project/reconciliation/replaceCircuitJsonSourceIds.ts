import { deduplicateSourceIdEntries } from "./deduplicateSourceIdEntries"
import { getCanonicalSourceId } from "./getCanonicalSourceId"

type SourceIdEntry = string
type ReplacementTargetId = string

export const replaceCircuitJsonSourceIds = ({
  circuitJsonNode,
  idReplacements,
}: {
  circuitJsonNode: unknown
  idReplacements: Map<SourceIdEntry, ReplacementTargetId>
}): void => {
  if (!circuitJsonNode || typeof circuitJsonNode !== "object") return

  for (const [fieldName, fieldEntry] of Object.entries(circuitJsonNode)) {
    if (fieldName.endsWith("_id") && typeof fieldEntry === "string") {
      Reflect.set(
        circuitJsonNode,
        fieldName,
        getCanonicalSourceId({ id: fieldEntry, idReplacements }),
      )
      continue
    }
    if (fieldName.endsWith("_ids") && Array.isArray(fieldEntry)) {
      Reflect.set(
        circuitJsonNode,
        fieldName,
        deduplicateSourceIdEntries({
          idEntries: fieldEntry,
          idReplacements,
        }),
      )
      continue
    }
    replaceCircuitJsonSourceIds({
      circuitJsonNode: fieldEntry,
      idReplacements,
    })
  }
}
