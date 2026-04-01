import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if event exists and is not full
    const event = await prisma.event.findUnique({
      where: { id: params.id },
      include: { _count: { select: { registrations: true } } }
    })

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 })
    }

    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      return NextResponse.json({ error: 'Event is full' }, { status: 400 })
    }

    // Check if user is already registered
    const existingRegistration = await prisma.eventRegistration.findUnique({
      where: {
        userId_eventId: {
          userId: session.user.id,
          eventId: params.id
        }
      }
    })

    if (existingRegistration) {
      return NextResponse.json({ error: 'Already registered' }, { status: 400 })
    }

    // Check if user has enough points for entry fee
    if (event.entryFee > 0) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { points: true }
      })

      if (!user || user.points < event.entryFee) {
        return NextResponse.json({ error: 'Insufficient points' }, { status: 400 })
      }

      // Deduct points
      await prisma.user.update({
        where: { id: session.user.id },
        data: { points: { decrement: event.entryFee } }
      })

      // Record point transaction
      await prisma.pointTransaction.create({
        data: {
          userId: session.user.id,
          type: 'SPEND',
          amount: -event.entryFee,
          description: `Inscripción a evento: ${event.name}`
        }
      })
    }

    // Create registration
    const registration = await prisma.eventRegistration.create({
      data: {
        userId: session.user.id,
        eventId: params.id
      }
    })

    return NextResponse.json(registration, { status: 201 })
  } catch (error) {
    console.error('Error registering for event:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if registration exists
    const registration = await prisma.eventRegistration.findUnique({
      where: {
        userId_eventId: {
          userId: session.user.id,
          eventId: params.id
        }
      }
    })

    if (!registration) {
      return NextResponse.json({ error: 'Not registered' }, { status: 400 })
    }

    // Get event to refund points if applicable
    const event = await prisma.event.findUnique({
      where: { id: params.id },
      select: { entryFee: true, name: true }
    })

    // Delete registration
    await prisma.eventRegistration.delete({
      where: {
        userId_eventId: {
          userId: session.user.id,
          eventId: params.id
        }
      }
    })

    // Refund points if entry fee was charged
    if (event && event.entryFee > 0) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { points: { increment: event.entryFee } }
      })

      await prisma.pointTransaction.create({
        data: {
          userId: session.user.id,
          type: 'EARN',
          amount: event.entryFee,
          description: `Reembolso por cancelación: ${event.name}`
        }
      })
    }

    return NextResponse.json({ message: 'Unregistered successfully' })
  } catch (error) {
    console.error('Error unregistering from event:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}