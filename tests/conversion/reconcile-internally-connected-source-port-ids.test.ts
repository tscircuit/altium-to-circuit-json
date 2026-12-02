import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { reconcileAltiumProjectSourceIds } from "../../lib/project/reconciliation/reconcileAltiumProjectSourceIds"

type SourceComponent = Extract<AnyCircuitElement, { type: "source_component" }>

test("reconciles and deduplicates nested internally_connected_source_port_ids groups", () => {
  const schematicElements: AnyCircuitElement[] = [
    {
      type: "source_component",
      source_component_id: "sch_comp_1",
      name: "J1",
      ftype: "simple_chip",
      internally_connected_source_port_ids: [
        ["sch_port_1", "sch_port_2"],
        ["sch_port_2", "sch_port_1"],
      ],
    },
    {
      type: "source_port",
      source_port_id: "sch_port_1",
      source_component_id: "sch_comp_1",
      name: "1",
      pin_number: 1,
    },
    {
      type: "source_port",
      source_port_id: "sch_port_2",
      source_component_id: "sch_comp_1",
      name: "2",
      pin_number: 2,
    },
  ]

  const pcbElements: AnyCircuitElement[] = [
    {
      type: "source_component",
      source_component_id: "pcb_comp_1",
      name: "J1",
      ftype: "simple_chip",
      internally_connected_source_port_ids: [["pcb_port_2", "pcb_port_1"]],
    },
    {
      type: "source_port",
      source_port_id: "pcb_port_1",
      source_component_id: "pcb_comp_1",
      name: "1",
      pin_number: 1,
    },
    {
      type: "source_port",
      source_port_id: "pcb_port_2",
      source_component_id: "pcb_comp_1",
      name: "2",
      pin_number: 2,
    },
  ]

  const reconciled = reconcileAltiumProjectSourceIds({
    elements: [...schematicElements, ...pcbElements],
    pcbElements,
  })

  const components = reconciled.filter(
    (element): element is SourceComponent =>
      element.type === "source_component",
  )

  expect(components).toHaveLength(1)
  expect(components[0]?.internally_connected_source_port_ids).toEqual([
    ["sch_port_1", "sch_port_2"],
  ])
})
