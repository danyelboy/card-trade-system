// app/api/trades/route.ts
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

  const trades = await prisma.trade.findMany({
    where: {
      OR: [
        { initiatorId: user.id },
        { receiverId: user.id }
      ]
    },
    include: {
      initiator: { select: { name: true } },
      receiver: { select: { name: true } },
      items: {
        include: {
          card: { select: { name: true, edition: true, rarity: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json(trades)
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
  console.log('📨 Body recibido:', JSON.stringify(body, null, 2))

  const offered = body.offeredCards || []
  const requested = body.wantedCards || body.requestedCards || []

  if (offered.length === 0 || requested.length === 0) {
    return NextResponse.json(
      { error: 'Debes seleccionar al menos una carta para ofrecer y una para recibir' },
      { status: 400 }
    )
  }

  const trade = await prisma.trade.create({
    data: {
      initiatorId: user.id,
      receiverId: user.id,
      status: 'PENDING',
      items: {
        create: [
          ...offered.map((cardId: string) => ({
            cardId,
            fromUserId: user.id,
            toUserId: user.id,
          })),
          ...requested.map((cardId: string) => ({
            cardId,
            fromUserId: user.id,
            toUserId: user.id,
          })),
        ],
      },
    },
  })

  return NextResponse.json(trade, { status: 201 })
}