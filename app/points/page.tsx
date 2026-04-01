'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Coins, Gift, TrendingUp, TrendingDown } from 'lucide-react'

interface PointTransaction {
  id: string
  type: 'EARN' | 'SPEND' | 'TRANSFER'
  amount: number
  description?: string
  createdAt: string
}

const redemptionOptions = [
  { value: 'discount_10', label: 'Descuento $10 (100 puntos)', points: 100 },
  { value: 'discount_25', label: 'Descuento $25 (250 puntos)', points: 250 },
  { value: 'discount_50', label: 'Descuento $50 (500 puntos)', points: 500 },
  { value: 'product_free', label: 'Producto gratis (300 puntos)', points: 300 }
]

export default function PointsPage() {
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState<PointTransaction[]>([])
  const [isRedeemDialogOpen, setIsRedeemDialogOpen] = useState(false)
  const [selectedRedemption, setSelectedRedemption] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPointsData()
  }, [])

  const fetchPointsData = async () => {
    try {
      const response = await fetch('/api/points')
      if (response.ok) {
        const data = await response.json()
        setBalance(data.balance)
        setTransactions(data.transactions)
      }
    } catch (error) {
      console.error('Error fetching points data:', error)
    } finally {
      setLoading(false)
    }
  }

  const redeemPoints = async () => {
    if (!selectedRedemption) return

    const option = redemptionOptions.find(opt => opt.value === selectedRedemption)
    if (!option) return

    if (balance < option.points) {
      alert('No tienes suficientes puntos')
      return
    }

    try {
      const response = await fetch('/api/points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'redeem',
          redemptionType: selectedRedemption,
          points: option.points
        })
      })

      if (response.ok) {
        setIsRedeemDialogOpen(false)
        setSelectedRedemption('')
        fetchPointsData()
        alert('Canje realizado exitosamente')
      } else {
        alert('Error al canjear puntos')
      }
    } catch (error) {
      console.error('Error redeeming points:', error)
      alert('Error al canjear puntos')
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'EARN':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'SPEND':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      case 'TRANSFER':
        return <Coins className="h-4 w-4 text-blue-500" />
      default:
        return <Coins className="h-4 w-4" />
    }
  }

  const getTransactionBadge = (type: string) => {
    const variants = {
      EARN: 'default',
      SPEND: 'destructive',
      TRANSFER: 'secondary'
    } as const

    return <Badge variant={variants[type as keyof typeof variants]}>{type}</Badge>
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Sistema de Puntos</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Puntos Actuales</CardTitle>
              <Coins className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{balance}</div>
              <p className="text-xs text-muted-foreground">
                Puntos disponibles para canjear
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Estimado</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${Math.floor(balance / 10)}</div>
              <p className="text-xs text-muted-foreground">
                Equivalente en descuentos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Acciones</CardTitle>
            </CardHeader>
            <CardContent>
              <Dialog open={isRedeemDialogOpen} onOpenChange={setIsRedeemDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full" disabled={balance < 100}>
                    <Gift className="h-4 w-4 mr-2" />
                    Canjear Puntos
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Canjear Puntos</DialogTitle>
                  </DialogHeader>
                  <div className="py-4">
                    <Select value={selectedRedemption} onValueChange={setSelectedRedemption}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar recompensa" />
                      </SelectTrigger>
                      <SelectContent>
                        {redemptionOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                            disabled={balance < option.points}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter>
                    <Button onClick={redeemPoints} disabled={!selectedRedemption}>
                      Canjear
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Historial de Puntos</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead>Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getTransactionIcon(transaction.type)}
                        {getTransactionBadge(transaction.type)}
                      </div>
                    </TableCell>
                    <TableCell>{transaction.description || 'Sin descripción'}</TableCell>
                    <TableCell className={transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                      {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                    </TableCell>
                    <TableCell>{new Date(transaction.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}