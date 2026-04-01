'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Plus, Minus, ShoppingCart, CreditCard, Trash2, Sparkles } from 'lucide-react'
import Confetti from 'react-confetti'

interface Card {
  id: string
  name: string
  edition: string
  rarity: string
  condition: string
  price: number
  stock: number
}

interface CartItem extends Card {
  cartQuantity: number
}

export default function POSPage() {
  const [search, setSearch] = useState('')
  const [cards, setCards] = useState<Card[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [total, setTotal] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (search.length > 2) {
      const timer = setTimeout(() => searchCards(), 300)
      return () => clearTimeout(timer)
    } else {
      setCards([])
    }
  }, [search])

  useEffect(() => {
    const newTotal = cart.reduce((sum, item) => sum + item.price * item.cartQuantity, 0)
    setTotal(newTotal)
  }, [cart])

  const searchCards = async () => {
    try {
      const res = await fetch(`/api/cards?search=${encodeURIComponent(search)}`)
      if (res.ok) {
        const data = await res.json()
        setCards(data)
      }
    } catch (error) {}
  }

  const addToCart = (card: Card) => {
    if (card.stock <= 0) return
    setCart(prev => {
      const exists = prev.find(i => i.id === card.id)
      if (exists) return prev.map(i => i.id === card.id ? { ...i, cartQuantity: i.cartQuantity + 1 } : i)
      return [...prev, { ...card, cartQuantity: 1 }]
    })
  }

  const updateQuantity = (id: string, change: number) => {
    setCart(prev => prev
      .map(item => item.id === id ? { ...item, cartQuantity: Math.max(1, item.cartQuantity + change) } : item)
      .filter(Boolean) as CartItem[]
    )
  }

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id))
  }

  const completeSale = async () => {
    if (cart.length === 0) return
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart.map(item => ({ id: item.id, quantity: item.cartQuantity, price: item.price })) })
      })
      if (res.ok) {
        const data = await res.json()
        setShowConfetti(true)
        setToast({ message: `¡Venta completada! +${data.pointsEarned} puntos ganados`, type: 'success' })
        setCart([])
        setSearch('')
        setTimeout(() => setShowConfetti(false), 4500)
      }
    } catch (error) {
      setToast({ message: 'Error al completar la venta', type: 'error' })
    }
  }

  return (
    <>
      {showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={250} />}

      <div className="min-h-screen bg-zinc-950 text-white p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-10">
            <Sparkles className="w-9 h-9 text-amber-400" />
            <h1 className="text-4xl font-light tracking-tighter">Punto de Venta</h1>
          </div>

          <div className="grid grid-cols-12 gap-8">
            {/* Panel izquierdo - Resultados */}
            <div className="col-span-12 lg:col-span-7">
              <div className="relative mb-8">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar cartas por nombre..."
                  className="pl-12 py-7 bg-zinc-900 border border-zinc-700 focus:border-amber-400 rounded-3xl text-white placeholder:text-zinc-400 text-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <AnimatePresence>
                  {cards.map((card) => (
                    <motion.div key={card.id} whileHover={{ scale: 1.03 }} className="group">
                      <Card className="bg-zinc-900 border border-zinc-700 hover:border-amber-400 transition-all duration-200">
                        <CardContent className="p-5">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-xl font-medium text-white">{card.name}</h3>
                              <p className="text-zinc-400 text-sm">{card.edition} • {card.rarity}</p>
                            </div>
                            <Badge className="bg-amber-400 text-black font-semibold">${card.price}</Badge>
                          </div>

                          <div className="mt-6 flex justify-between items-center">
                            <p className="text-emerald-400 text-sm">Stock: <span className="font-semibold">{card.stock}</span></p>
                            <Button
                              onClick={() => addToCart(card)}
                              disabled={card.stock <= 0}
                              className="bg-transparent hover:bg-amber-400 hover:text-black border border-amber-400 text-amber-400 px-6"
                            >
                              <Plus className="mr-2" size={18} />
                              Agregar
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Panel derecho - Carrito */}
            <div className="col-span-12 lg:col-span-5">
              <Card className="bg-zinc-900 border border-zinc-700 h-full">
                <CardContent className="p-6 h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-6">
                    <ShoppingCart className="text-amber-400" />
                    <h2 className="text-2xl font-medium">Carrito</h2>
                  </div>

                  <div className="flex-1">
                    {cart.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-zinc-400">El carrito está vacío</div>
                    ) : (
                      cart.map((item) => (
                        <motion.div key={item.id} className="flex justify-between items-center bg-zinc-800 p-4 rounded-2xl mb-3">
                          <div className="flex-1">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-zinc-400">${item.price} × {item.cartQuantity}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => updateQuantity(item.id, -1)}>-</Button>
                            <span className="w-8 text-center font-medium">{item.cartQuantity}</span>
                            <Button size="sm" variant="outline" onClick={() => updateQuantity(item.id, 1)}>+</Button>
                            <Button size="sm" variant="destructive" onClick={() => removeFromCart(item.id)}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>

                  <div className="pt-6 border-t border-zinc-700">
                    <div className="flex justify-between text-3xl font-light mb-6">
                      <span>Total</span>
                      <span className="text-amber-400">${total.toFixed(2)}</span>
                    </div>
                    <Button
                      onClick={completeSale}
                      disabled={cart.length === 0}
                      className="w-full py-8 text-xl bg-amber-400 hover:bg-amber-500 text-black rounded-3xl"
                    >
                      <CreditCard className="mr-3" />
                      Completar Venta
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-8 right-8 z-50"
          >
            <div className={`px-8 py-4 rounded-3xl text-lg ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'} text-white`}>
              {toast.message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}