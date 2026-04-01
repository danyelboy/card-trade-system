import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Transaction, PointTransaction, Event, Card, Product } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = parseInt(searchParams.get('period') || '30')
    const type = searchParams.get('type') || 'all'

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - period)

    // Summary statistics
    const [totalSalesResult, totalTradesResult, pointsRedeemedResult, activeEventsResult, totalUsersResult] = await Promise.all([
      // Total sales
      prisma.transaction.aggregate({
        where: {
          type: 'BUY',
          createdAt: { gte: startDate }
        },
        _sum: { price: true }
      }),

      // Total trades
      prisma.trade.count({
        where: {
          status: 'COMPLETED',
          createdAt: { gte: startDate }
        }
      }),

      // Points redeemed
      prisma.pointTransaction.aggregate({
        where: {
          type: 'SPEND',
          createdAt: { gte: startDate }
        },
        _sum: { amount: true }
      }),

      // Active events
      prisma.event.count({
        where: {
          date: { gte: new Date() }
        }
      }),

      // Total users
      prisma.user.count()
    ])

    // Low stock items
    const lowStockCards = await prisma.card.findMany({
      where: { stock: { lt: 10 } },
      select: { name: true, stock: true },
      take: 10
    })

    const lowStockProducts = await prisma.product.findMany({
      where: { stock: { lt: 10 } },
      select: { name: true, stock: true },
      take: 10
    })

    // Top selling cards
    const topSellingCards = await prisma.transaction.groupBy({
      by: ['cardId'],
      where: {
        type: 'BUY',
        cardId: { not: null },
        createdAt: { gte: startDate }
      },
      _sum: { quantity: true, price: true },
      _count: true,
      orderBy: { _sum: { quantity: 'desc' } },
      take: 10
    })

    const topSellingCardsWithNames = await Promise.all(
      topSellingCards.map(async (item: any) => {
        if (!item.cardId) return null
        const card = await prisma.card.findUnique({
          where: { id: item.cardId },
          select: { name: true }
        })
        return {
          name: card?.name || 'Unknown',
          totalSold: item._sum.quantity || 0,
          revenue: item._sum.price || 0
        }
      })
    )

    // Recent transactions (mixed from different tables)
    const [recentTransactions, recentPointTransactions] = await Promise.all([
      prisma.transaction.findMany({
        where: { createdAt: { gte: startDate } },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20
      }),
      prisma.pointTransaction.findMany({
        where: { createdAt: { gte: startDate } },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20
      })
    ])

    // Combine and sort recent transactions
    const allRecentTransactions = [
      ...recentTransactions.map((t: any) => ({
        id: t.id,
        type: t.type,
        user: t.user,
        amount: t.price || 0,
        createdAt: t.createdAt.toISOString(),
        description: `Compra de ${t.cardId ? 'carta' : 'producto'}`
      })),
      ...recentPointTransactions.map((t: any) => ({
        id: t.id,
        type: t.type,
        user: t.user,
        amount: t.amount,
        createdAt: t.createdAt.toISOString(),
        description: t.description
      }))
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 20)

    // Event stats
    const eventStats = await prisma.event.findMany({
      include: {
        _count: { select: { registrations: true } }
      },
      orderBy: { date: 'desc' },
      take: 10
    })

    const formattedEventStats = eventStats.map((event: any) => ({
      name: event.name,
      registrations: event._count.registrations,
      date: event.date.toISOString()
    }))

    const reportData = {
      summary: {
        totalSales: totalSalesResult._sum.price || 0,
        totalTrades: totalTradesResult,
        pointsRedeemed: Math.abs(pointsRedeemedResult._sum.amount || 0),
        activeEvents: activeEventsResult,
        totalUsers: totalUsersResult,
        lowStockItems: lowStockCards.length + lowStockProducts.length
      },
      recentTransactions: allRecentTransactions,
      topSellingCards: topSellingCardsWithNames.filter(Boolean),
      lowStockItems: [
        ...lowStockCards.map((item: any) => ({ ...item, type: 'Carta' })),
        ...lowStockProducts.map((item: any) => ({ ...item, type: 'Producto' }))
      ],
      eventStats: formattedEventStats
    }

    return NextResponse.json(reportData)
  } catch (error) {
    console.error('Error generating reports:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}