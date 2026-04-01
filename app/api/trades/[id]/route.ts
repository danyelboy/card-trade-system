// app/api/trades/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body = await req.json()
  const { status } = body

  // Solo permitir estados válidos
  if (!['ACCEPTED', 'REJECTED', 'COMPLETED'].includes(status)) {
    return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })
  }

  const trade = await prisma.trade.update({
    where: { id },
    data: { status }
  })

  return NextResponse.json(trade)
}