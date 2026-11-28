import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { parseAltiumSchDoc } from "altiumts"
import { convertAltiumSchDocToCircuitJson } from "../../lib"

test("duplicate consecutive vertices on a schematic wire do not short unrelated nets", () => {
  const schematicText = [
    "|RECORD=31|FONTIDCOUNT=1|SIZE1=10|FONTNAME1=Times New Roman",
    "|RECORD=27|LOCATIONCOUNT=3|X1=10|Y1=10|X2=10|Y2=10|X3=50|Y3=10",
    "|RECORD=25|LOCATION.X=10|LOCATION.Y=10|TEXT=NET_A",
    "|RECORD=27|LOCATIONCOUNT=2|X1=200|Y1=200|X2=250|Y2=200",
    "|RECORD=25|LOCATION.X=200|LOCATION.Y=200|TEXT=NET_B",
  ].join("\n")

  const circuitJson = convertAltiumSchDocToCircuitJson(
    parseAltiumSchDoc(schematicText),
  )
  const sourceTraces = cju(circuitJson).source_trace.list()

  expect(sourceTraces).toHaveLength(2)
  expect(sourceTraces.map((trace) => trace.connected_source_net_ids)).toEqual([
    ["source_net_altium_net_a"],
    ["source_net_altium_net_b"],
  ])
})
