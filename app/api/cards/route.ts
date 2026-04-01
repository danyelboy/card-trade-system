// app/api/cards/route.ts  (VERSIÓN DE PRUEBA - sin auth)
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search') || ''

  const cards = await prisma.card.findMany({
    where: {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { edition: { contains: search, mode: 'insensitive' } },
      ],
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(cards)
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  const card = await prisma.card.create({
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

  return NextResponse.json(card, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id') || ''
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

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id') || ''

  await prisma.card.delete({ where: { id } })

  return NextResponse.json({ success: true })
}