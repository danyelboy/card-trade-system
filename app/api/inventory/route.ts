import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  // TEMPORAL: Devuelve TODAS las cartas como si estuvieran en tu inventario
  // (para poder probar el intercambio sin tener que crear Inventory manualmente)
  const cards = await prisma.card.findMany({
    select: {
      id: true,
      name: true,
      edition: true,
      rarity: true,
      condition: true,
      price: true,
      stock: true,
    }
  })

  return NextResponse.json(cards)
}