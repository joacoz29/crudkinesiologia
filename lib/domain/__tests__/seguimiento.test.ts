import { describe, it, expect } from "vitest"
import { sesionesPorAgotar, inasistentesDelMes } from "@/lib/tareas"
import type { Patient, Turno } from "@/types"

const trat = (aut: number, usadas: number) => ({
  tratamientos: [{ id: "t", nroAutorizacion: "1", sesionesAutorizadas: aut, sesiones: Array.from({ length: usadas }, (_, i) => `s${i}`) }],
})
const pac = (id: string, over: object = {}) => ({ id, nombre: id, apellido: "X", ...over }) as unknown as Patient
const t = (patientId: string | undefined, estado: Turno["estado"], justificado?: boolean) =>
  ({ id: Math.random().toString(), patientId, nombre: patientId ?? "Sin", apellido: "Ficha", hora: "10:00", estado, justificado }) as Turno

describe("sesionesPorAgotar", () => {
  it("2 o menos restantes, agotados primero; filtra por activos", () => {
    const ps = [pac("a", trat(10, 8)), pac("b", trat(10, 12)), pac("c", trat(10, 5)), pac("d"), pac("e", trat(10, 10))]
    expect(sesionesPorAgotar(ps).map((x) => [x.patientId, x.restantes])).toEqual([["b", -2], ["e", 0], ["a", 2]])
    expect(sesionesPorAgotar(ps, new Set(["a"])).map((x) => x.patientId)).toEqual(["a"])
  })
})

describe("inasistentesDelMes", () => {
  it("cuenta ausencias del mes por paciente (también sin ficha) y justificadas", () => {
    const turnos = {
      "2026-12-02": [t("a", "ausente"), t("b", "ausente", true), t("c", "asistio")],
      "2026-12-09": [t("a", "ausente", true), t(undefined, "ausente")],
      "2026-11-30": [t("b", "ausente")],
    }
    const r = inasistentesDelMes(turnos, "2026-12")
    expect(r[0]).toEqual({ patientId: "a", nombre: "a Ficha", faltas: 2, justificadas: 1 })
    expect(r.map((x) => x.nombre)).toEqual(["a Ficha", "b Ficha", "Sin Ficha"])
  })
})
