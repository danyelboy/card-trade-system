// app/api/points/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) {
    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 401 })
  }

  const transactions = await prisma.pointTransaction.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json({
    balance: user.points,        // ← lo que espera el frontend
    transactions                 // ← lo que espera el frontend
  })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) {
    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 401 })
  }

  const body = await req.json()
  const { points } = body   // el frontend envía "points"

  if (user.points < points) {
    return NextResponse.json({ error: 'Puntos insuficientes' }, { status: 400 })
  }

  // Restar puntos
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { points: user.points - points }
  })

  // Registrar movimiento
  await prisma.pointTransaction.create({
    data: {
      userId: user.id,
      type: 'SPEND',
      amount: -points,
      description: 'Canje de puntos'
    }
  })

  return NextResponse.json({
    balance: updatedUser.points,
    success: true
  })
}