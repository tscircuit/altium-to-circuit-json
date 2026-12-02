import { getCanonicalSourceId } from "./getCanonicalSourceId"

type SourceIdEntry = string
type SourceIdGroupSignature = string
type ReplacementTargetId = string

export const deduplicateSourceIdEntries = ({
  idEntries,
  idReplacements,
}: {
  idEntries: unknown[]
  idReplacements?: Map<SourceIdEntry, ReplacementTargetId>
}): unknown[] => {
  const seenFlatIds = new Set<SourceIdEntry>()
  const seenGroupSignatures = new Set<SourceIdGroupSignature>()
  const deduplicatedEntries: unknown[] = []

  for (const idEntry of idEntries) {
    if (typeof idEntry === "string") {
      const canonicalId = idReplacements
        ? getCanonicalSourceId({ id: idEntry, idReplacements })
        : idEntry
      if (seenFlatIds.has(canonicalId)) continue
      seenFlatIds.add(canonicalId)
      deduplicatedEntries.push(canonicalId)
      continue
    }
    if (Array.isArray(idEntry)) {
      const normalizedGroup: SourceIdEntry[] = []
      const seenInnerIds = new Set<SourceIdEntry>()
      for (const nestedEntry of idEntry) {
        if (typeof nestedEntry !== "string") continue
        const canonicalId = idReplacements
          ? getCanonicalSourceId({ id: nestedEntry, idReplacements })
          : nestedEntry
        if (seenInnerIds.has(canonicalId)) continue
        seenInnerIds.add(canonicalId)
        normalizedGroup.push(canonicalId)
      }
      if (normalizedGroup.length === 0) continue
      const groupSignature = [...normalizedGroup].sort().join("\0")
      if (seenGroupSignatures.has(groupSignature)) continue
      seenGroupSignatures.add(groupSignature)
      deduplicatedEntries.push(normalizedGroup)
      continue
    }
    deduplicatedEntries.push(idEntry)
  }

  return deduplicatedEntries
}
