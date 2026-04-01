// app/api/events/[id]/route.ts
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
  console.log('📨 Body recibido para editar evento:', JSON.stringify(body, null, 2))

  const event = await prisma.event.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      date: new Date(body.date),
      location: body.location,
      maxParticipants: parseInt(body.maxCapacity) || parseInt(body.maxParticipants) || 0,
      entryFee: parseFloat(body.inscriptionCost) || parseFloat(body.entryFee) || 0
    }
  })

  return NextResponse.json(event)
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  await prisma.event.delete({ where: { id } })

  return NextResponse.json({ success: true })
}