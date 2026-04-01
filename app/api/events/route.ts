// app/api/events/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const events = await prisma.event.findMany({
    orderBy: { date: 'asc' },
    include: {
      registrations: true
    }
  })

  return NextResponse.json(events)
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

  const event = await prisma.event.create({
    data: {
      name: body.name,
      description: body.description,
      date: new Date(body.date),
      location: body.location,
      maxParticipants: parseInt(body.maxCapacity) || 0,
      entryFee: parseFloat(body.inscriptionCost) || 0
    }
  })

  return NextResponse.json(event, { status: 201 })
}