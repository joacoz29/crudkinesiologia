import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const year = req.nextUrl.searchParams.get("year") ?? String(new Date().getFullYear())
  // Va directo a la URL externa: solo un año razonable de 4 dígitos
  if (!/^\d{4}$/.test(year) || Number(year) < 2000 || Number(year) > 2100) {
    return NextResponse.json([], { status: 400 })
  }
  try {
    const res = await fetch(`https://api.argentinadatos.com/v1/feriados/${year}`, {
      next: { revalidate: 86400 }, // cache 24 h en el servidor
    })
    if (!res.ok) return NextResponse.json([])
    return NextResponse.json(await res.json())
  } catch {
    return NextResponse.json([])
  }
}
