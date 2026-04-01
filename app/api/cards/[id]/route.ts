// app/api/cards/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// PUT - Actualizar carta
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const body = await req.json()

  const card = await prisma.card.update({
    where: { id },
    data: {
      name: body.name,
      game: body.game,
      edition: body.edition,
      rarity: body.rarity,
      condition: body.condition,
      price: parseFloat(body.price),
      stock: parseInt(body.stock),
      imageUrl: body.imageUrl || null,
      description: body.description || null,
    },
  })

  return NextResponse.json(card)
}

// DELETE - Eliminar carta
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  await prisma.card.delete({ where: { id } })

  return NextResponse.json({ success: true })
}