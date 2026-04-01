'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Plus, Check, X, Eye } from 'lucide-react'

interface Trade {
  id: string
  initiatorId: string
  receiverId: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED'
  createdAt: string
  updatedAt: string
  initiator: { name: string }
  receiver: { name: string }
  items: TradeItem[]
}

interface TradeItem {
  id: string
  cardId?: string
  productId?: string
  quantity: number
  fromUserId: string
  toUserId: string
  card?: { name: string; edition: string; rarity: string }
  product?: { name: string }
}

interface Card {
  id: string
  name: string
  edition: string
  rarity: string
  condition: string
  quantity: number
}

export default function TradesPage() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [inventory, setInventory] = useState<Card[]>([])
  const [availableCards, setAvailableCards] = useState<Card[]>([])
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [selectedOfferedCards, setSelectedOfferedCards] = useState<string[]>([])
  const [selectedWantedCards, setSelectedWantedCards] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTrades()
    fetchInventory()
    fetchAvailableCards()
  }, [])

  const fetchTrades = async () => {
    try {
      const response = await fetch('/api/trades')
      if (response.ok) {
        const data = await response.json()
        setTrades(data)
      }
    } catch (error) {
      console.error('Error fetching trades:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchInventory = async () => {
    try {
      const response = await fetch('/api/inventory')
      if (response.ok) {
        const data = await response.json()
        setInventory(data)
      }
    } catch (error) {
      console.error('Error fetching inventory:', error)
    }
  }

  const fetchAvailableCards = async () => {
    try {
      const response = await fetch('/api/cards')
      if (response.ok) {
        const data = await response.json()
        setAvailableCards(data)
      }
    } catch (error) {
      console.error('Error fetching available cards:', error)
    }
  }

  const createTrade = async () => {
    if (selectedOfferedCards.length === 0 || selectedWantedCards.length === 0) {
      alert('Debes seleccionar al menos una carta para ofrecer y una para recibir')
      return
    }

    try {
      const response = await fetch('/api/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offeredCards: selectedOfferedCards,
          wantedCards: selectedWantedCards
        })
      })

      if (response.ok) {
        setIsCreateDialogOpen(false)
        resetForm()
        fetchTrades()
        alert('Intercambio propuesto exitosamente')
      } else {
        alert('Error al crear el intercambio')
      }
    } catch (error) {
      console.error('Error creating trade:', error)
      alert('Error al crear el intercambio')
    }
  }

  const updateTradeStatus = async (tradeId: string, status: 'ACCEPTED' | 'REJECTED' | 'COMPLETED') => {
    try {
      const response = await fetch(`/api/trades/${tradeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })

      if (response.ok) {
        fetchTrades()
        alert(`Intercambio ${status.toLowerCase()} exitosamente`)
      } else {
        alert('Error al actualizar el intercambio')
      }
    } catch (error) {
      console.error('Error updating trade:', error)
      alert('Error al actualizar el intercambio')
    }
  }

  const resetForm = () => {
    setSelectedOfferedCards([])
    setSelectedWantedCards([])
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      PENDING: 'secondary',
      ACCEPTED: 'default',
      REJECTED: 'destructive',
      COMPLETED: 'outline'
    } as const

    return <Badge variant={variants[status as keyof typeof variants]}>{status}</Badge>
  }

  const pendingTrades = trades.filter(trade => trade.status === 'PENDING')
  const completedTrades = trades.filter(trade => trade.status !== 'PENDING')

  if (loading) {
    return <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Intercambios de Cartas</h1>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Intercambio
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Proponer Nuevo Intercambio</DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div>
                  <h3 className="font-medium mb-2">Cartas que ofreces (de tu inventario)</h3>
                  <Select onValueChange={(value) => setSelectedOfferedCards([value])}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar carta" />
                    </SelectTrigger>
                    <SelectContent>
                      {inventory.map((card) => (
                        <SelectItem key={card.id} value={card.id}>
                          {card.name} - {card.edition} ({card.quantity} disponibles)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Cartas que quieres (del catálogo)</h3>
                  <Select onValueChange={(value) => setSelectedWantedCards([value])}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar carta" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCards.map((card) => (
                        <SelectItem key={card.id} value={card.id}>
                          {card.name} - {card.edition} - {card.rarity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={createTrade}>Proponer Intercambio</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending">Pendientes ({pendingTrades.length})</TabsTrigger>
            <TabsTrigger value="completed">Historial ({completedTrades.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle>Intercambios Pendientes</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Iniciador</TableHead>
                      <TableHead>Receptor</TableHead>
                      <TableHead>Cartas Ofrecidas</TableHead>
                      <TableHead>Cartas Solicitadas</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingTrades.map((trade) => (
                      <TableRow key={trade.id}>
                        <TableCell>{trade.initiator?.name || '—'}</TableCell>
                        <TableCell>{trade.receiver?.name || '—'}</TableCell>
                        <TableCell>
                          {trade.items.filter(item => item.fromUserId === trade.initiatorId).map(item => (
                            <div key={item.id} className="text-sm">
                              {item.card?.name || item.product?.name} (x{item.quantity})
                            </div>
                          ))}
                        </TableCell>
                        <TableCell>
                          {trade.items.filter(item => item.toUserId === trade.initiatorId).map(item => (
                            <div key={item.id} className="text-sm">
                              {item.card?.name || item.product?.name} (x{item.quantity})
                            </div>
                          ))}
                        </TableCell>
                        <TableCell>{new Date(trade.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>{getStatusBadge(trade.status)}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateTradeStatus(trade.id, 'ACCEPTED')}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateTradeStatus(trade.id, 'REJECTED')}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed">
            <Card>
              <CardHeader>
                <CardTitle>Historial de Intercambios</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Iniciador</TableHead>
                      <TableHead>Receptor</TableHead>
                      <TableHead>Cartas Ofrecidas</TableHead>
                      <TableHead>Cartas Solicitadas</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {completedTrades.map((trade) => (
                      <TableRow key={trade.id}>
                        <TableCell>{trade.initiator.name}</TableCell>
                        <TableCell>{trade.receiver.name}</TableCell>
                        <TableCell>
                          {trade.items.filter(item => item.fromUserId === trade.initiatorId).map(item => (
                            <div key={item.id} className="text-sm">
                              {item.card?.name || item.product?.name} (x{item.quantity})
                            </div>
                          ))}
                        </TableCell>
                        <TableCell>
                          {trade.items.filter(item => item.toUserId === trade.initiatorId).map(item => (
                            <div key={item.id} className="text-sm">
                              {item.card?.name || item.product?.name} (x{item.quantity})
                            </div>
                          ))}
                        </TableCell>
                        <TableCell>{new Date(trade.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>{getStatusBadge(trade.status)}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}