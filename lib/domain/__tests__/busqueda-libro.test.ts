import { describe, it, expect } from "vitest"
import { coincideBusqueda } from "@/lib/domain/paciente"
import { yaTieneEntradaPaciente, libroEntryIdPaciente } from "@/lib/domain/libro"

const p = { nombre: "Juan Carlos", apellido: "Pérez", dni: "30.123.456" }

describe("coincideBusqueda", () => {
  it("sin acentos ni mayúsculas, por palabras en cualquier orden", () => {
    for (const q of ["perez", "PÉREZ", "juan perez", "perez juan", "juan  pérez", "carlos per"]) {
      expect(coincideBusqueda(p, q)).toBe(true)
    }
    expect(coincideBusqueda(p, "juan gomez")).toBe(false)
  })

  it("DNI con o sin puntos, también legacy numérico", () => {
    expect(coincideBusqueda(p, "30123")).toBe(true)
    expect(coincideBusqueda(p, "30.123.456")).toBe(true)
    expect(coincideBusqueda({ ...p, dni: 30123456 as unknown as string }, "123456")).toBe(true)
    expect(coincideBusqueda(p, "999")).toBe(false)
  })

  it("búsqueda vacía coincide con todos", () => {
    expect(coincideBusqueda(p, "  ")).toBe(true)
  })
})

describe("yaTieneEntradaPaciente", () => {
  const e = (over: object) =>
    ({ id: "x", tipo: "Paciente", nombreApellido: "Juan Pérez", cobertura: "Particular", obraSocial: "-", debe: 0, haber: 0, ...over }) as never

  it("por paciente (campo o id fijo)", () => {
    expect(yaTieneEntradaPaciente([e({ nombreApellido: "Otro", patientId: "p1" })], { patientId: "p1", nombreApellido: "Juan Pérez" })).toBe(true)
    expect(yaTieneEntradaPaciente([e({ nombreApellido: "Otro", id: libroEntryIdPaciente("p1") })], { patientId: "p1", nombreApellido: "Z" })).toBe(true)
  })

  it("por nombre sin acentos/mayúsculas/espacios (entradas cargadas a mano)", () => {
    expect(yaTieneEntradaPaciente([e({ nombreApellido: " juan  PEREZ " })], { patientId: "p1", nombreApellido: "Juan Pérez" })).toBe(true)
  })

  it("un gasto con el mismo texto no cuenta, y otro paciente tampoco", () => {
    expect(yaTieneEntradaPaciente([e({ tipo: "Gasto" })], { nombreApellido: "Juan Pérez" })).toBe(false)
    expect(yaTieneEntradaPaciente([e({ nombreApellido: "Ana Díaz", patientId: "p2" })], { patientId: "p1", nombreApellido: "Juan Pérez" })).toBe(false)
  })
})
