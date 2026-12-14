"use client"

import { AlertTriangle, UserX, ChevronRight } from "lucide-react"
import type { Inasistente, PorAgotar } from "@/lib/tareas"

// Dos listas de seguimiento para recepción (antes en Admin → Datos): a quién
// pedirle la nueva orden y a quién confirmarle el turno el día antes. Se calculan
// en Recepción con datos ya cargados; acá solo se dibujan.

function Fila({ onClick, children }: { onClick?: () => void; children: React.ReactNode }) {
  const base = "flex w-full items-center gap-2 py-2 text-left"
  return onClick ? (
    <button type="button" onClick={onClick} className={`${base} group -mx-2 rounded-lg px-2 hover:bg-slate-50`} style={{ width: "calc(100% + 1rem)" }}>
      {children}
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-slate-500" />
    </button>
  ) : (
    <div className={base}>{children}</div>
  )
}

export function RecepcionSeguimiento({
  porAgotar,
  inasistentes,
  mesNombre,
  onAbrirFicha,
}: {
  porAgotar: PorAgotar[]
  inasistentes: Inasistente[]
  mesNombre: string
  onAbrirFicha: (patientId: string) => void
}) {
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#001633]">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Sesiones por agotar
        </h2>
        <p className="mb-3 text-[11px] text-slate-400">
          Pacientes activos con 2 sesiones o menos de su autorización — pedirles la nueva orden
        </p>
        {porAgotar.length === 0 ? (
          <p className="text-xs text-slate-400">Ningún paciente cerca de agotar sus sesiones</p>
        ) : (
          <div className="-mx-4 max-h-72 divide-y divide-slate-100 overflow-y-auto px-4">
            {porAgotar.map((p) => (
              <Fila key={p.patientId} onClick={() => onAbrirFicha(p.patientId)}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-700">{p.nombre}</p>
                  {p.telefono && <p className="text-[11px] text-slate-400">{p.telefono}</p>}
                </div>
                <span className="text-[11px] tabular-nums text-slate-400">{p.used}/{p.authorized}</span>
                <span
                  className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                    p.restantes <= 0 ? "border-red-200 bg-red-50 text-red-700" : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                >
                  {p.restantes <= 0 ? "Agotadas" : `Queda${p.restantes !== 1 ? "n" : ""} ${p.restantes}`}
                </span>
              </Fila>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#001633]">
          <UserX className="h-4 w-4 text-red-400" />
          Inasistentes de {mesNombre}
        </h2>
        <p className="mb-3 text-[11px] text-slate-400">Pacientes con más faltas — conviene confirmarles el turno el día antes</p>
        {inasistentes.length === 0 ? (
          <p className="text-xs text-slate-400">Sin ausencias este mes</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {inasistentes.map((i) => (
              <Fila key={i.patientId ?? i.nombre} onClick={i.patientId ? () => onAbrirFicha(i.patientId!) : undefined}>
                <p className="min-w-0 flex-1 truncate text-sm text-slate-700">{i.nombre}</p>
                {i.justificadas > 0 && <span className="text-[11px] text-slate-400">{i.justificadas} justif.</span>}
                <span className="whitespace-nowrap rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                  {i.faltas} falta{i.faltas !== 1 ? "s" : ""}
                </span>
              </Fila>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
