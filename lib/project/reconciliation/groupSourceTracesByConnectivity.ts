import type { AnyCircuitElement } from "circuit-json"
import type { SourceTraceConnectivityGroup } from "../types"
import { getSourceTraceConnectivityTokens } from "./getSourceTraceConnectivityTokens"

export const groupSourceTracesByConnectivity = ({
  elements,
  idReplacements,
}: {
  elements: AnyCircuitElement[]
  idReplacements: Map<string, string>
}): SourceTraceConnectivityGroup[] => {
  const groups = new Map<SourceTraceConnectivityGroup, number>()
  const groupByToken = new Map<string, SourceTraceConnectivityGroup>()
  let nextOrder = 0

  for (const element of elements) {
    if (element.type !== "source_trace") continue
    const connectivityTokens = getSourceTraceConnectivityTokens({
      idReplacements,
      sourceTrace: element,
    })
    if (connectivityTokens.length === 0) continue
    const matches = new Set<SourceTraceConnectivityGroup>()
    for (const token of connectivityTokens) {
      const group = groupByToken.get(token)
      if (group) matches.add(group)
    }
    // A bridge must merge groups in creation order, regardless of token order.
    const [canonicalGroup, ...mergedGroups] = [...matches].sort(
      (a, b) => (groups.get(a) ?? 0) - (groups.get(b) ?? 0),
    )
    if (!canonicalGroup) {
      const group = {
        connectivityTokens: new Set(connectivityTokens),
        traces: [element],
      }
      groups.set(group, nextOrder++)
      for (const token of connectivityTokens) groupByToken.set(token, group)
      continue
    }

    canonicalGroup.traces.push(element)
    for (const token of connectivityTokens) {
      canonicalGroup.connectivityTokens.add(token)
      groupByToken.set(token, canonicalGroup)
    }
    for (const mergedGroup of mergedGroups) {
      canonicalGroup.traces.push(...mergedGroup.traces)
      for (const token of mergedGroup.connectivityTokens) {
        canonicalGroup.connectivityTokens.add(token)
        groupByToken.set(token, canonicalGroup)
      }
      groups.delete(mergedGroup)
    }
  }

  return [...groups.keys()]
}
