// app/api/transactions/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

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
  const { items } = body

  if (!items || items.length === 0) {
    return NextResponse.json({ error: 'No hay items' }, { status: 400 })
  }

  // Calcular total
  const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)

  // Crear transacciones (una por ítem)
  for (const item of items) {
    await prisma.transaction.create({
      data: {
        userId: user.id,
        type: 'SELL',
        cardId: item.id,
        quantity: item.quantity,
        price: item.price
      }
    })

    // 🔥 REDUCIR STOCK AQUÍ
    await prisma.card.update({
      where: { id: item.id },
      data: { stock: { decrement: item.quantity } }
    })
  }

  // Calcular y sumar puntos
  const pointsEarned = Math.floor(total / 100) * 10

  if (pointsEarned > 0) {
    await prisma.user.update({
      where: { id: user.id },
      data: { points: { increment: pointsEarned } }
    })

    await prisma.pointTransaction.create({
      data: {
        userId: user.id,
        type: 'EARN',
        amount: pointsEarned,
        description: `Venta en POS - $${total}`
      }
    })
  }

  return NextResponse.json({
    success: true,
    pointsEarned,
    total
  })
}