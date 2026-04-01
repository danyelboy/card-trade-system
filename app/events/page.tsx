'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Calendar, Plus, Users, MapPin, Clock, Edit, Trash2, UserPlus, UserMinus } from 'lucide-react'

interface Event {
  id: string
  name: string
  description?: string
  date: string
  location?: string
  maxParticipants?: number
  entryFee: number
  createdAt: string
  updatedAt: string
  _count?: {
    registrations: number
  }
  registrations?: Array<{
    user: { name: string }
  }>
}

interface User {
  id: string
  name: string
  role: string
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: '',
    location: '',
    maxParticipants: '',
    entryFee: ''
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEvents()
    fetchUser()
  }, [])

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events')
      if (response.ok) {
        const data = await response.json()
        setEvents(data)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/auth/session')
      if (response.ok) {
        const session = await response.json()
        setUser(session?.user || null)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
    }
  }

  const createEvent = async () => {
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          date: formData.date,
          location: formData.location,
          maxCapacity: formData.maxParticipants ? parseInt(formData.maxParticipants) : null,
          inscriptionCost: parseFloat(formData.entryFee) || 0
        })
      })
      if (response.ok) {
        setIsCreateDialogOpen(false)
        resetForm()
        fetchEvents()
        alert('Evento creado exitosamente')
      } else {
        alert('Error al crear el evento')
      }
    } catch (error) {
      console.error('Error creating event:', error)
      alert('Error al crear el evento')
    }
  }

  const updateEvent = async () => {
    if (!editingEvent) return
    try {
      const response = await fetch(`/api/events/${editingEvent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          date: formData.date,
          location: formData.location,
          maxCapacity: formData.maxParticipants ? parseInt(formData.maxParticipants) : null,
          inscriptionCost: parseFloat(formData.entryFee) || 0
        })
      })
      if (response.ok) {
        setEditingEvent(null)
        resetForm()
        fetchEvents()
        alert('Evento actualizado exitosamente')
      } else {
        alert('Error al actualizar el evento')
      }
    } catch (error) {
      console.error('Error updating event:', error)
      alert('Error al actualizar el evento')
    }
  }

  const deleteEvent = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este evento?')) return
    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        fetchEvents()
        alert('Evento eliminado exitosamente')
      } else {
        alert('Error al eliminar el evento')
      }
    } catch (error) {
      console.error('Error deleting event:', error)
      alert('Error al eliminar el evento')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      date: '',
      location: '',
      maxParticipants: '',
      entryFee: ''
    })
  }

  const openEditDialog = (event: Event) => {
    setEditingEvent(event)
    setFormData({
      name: event.name,
      description: event.description || '',
      date: new Date(event.date).toISOString().slice(0, 16),
      location: event.location || '',
      maxParticipants: event.maxParticipants?.toString() || '',
      entryFee: event.entryFee.toString()
    })
  }

  const isUserRegistered = (event: Event) => {
    return event.registrations?.some(reg => reg.user.name === user?.name)
  }

  const isEventFull = (event: Event) => {
    return event.maxParticipants && event._count?.registrations >= event.maxParticipants
  }

  const isEventPast = (event: Event) => {
    return new Date(event.date) < new Date()
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">Cargando...</div>
  }

  const upcomingEvents = events.filter(event => !isEventPast(event))
  const pastEvents = events.filter(event => isEventPast(event))

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Calendar className="h-8 w-8 mr-3" />
            Eventos y Torneos
          </h1>
          {user?.role === 'ADMIN' && (
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Evento
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Evento</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nombre</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">Descripción</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">Fecha y Hora</Label>
                    <Input
                      id="date"
                      type="datetime-local"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="location" className="text-right">Ubicación</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="maxParticipants" className="text-right">Cupo Máximo</Label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      value={formData.maxParticipants}
                      onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="entryFee" className="text-right">Costo de Inscripción</Label>
                    <Input
                      id="entryFee"
                      type="number"
                      value={formData.entryFee}
                      onChange={(e) => setFormData({ ...formData, entryFee: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={createEvent}>Crear Evento</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upcoming">Próximos ({upcomingEvents.length})</TabsTrigger>
            <TabsTrigger value="past">Pasados ({pastEvents.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map((event) => (
                <Card key={event.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      {event.name}
                      {isEventPast(event) && <Badge variant="secondary">Pasado</Badge>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(event.date).toLocaleString()}
                      </p>
                      {event.location && (
                        <p className="text-sm text-gray-600 flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {event.location}
                        </p>
                      )}
                      <p className="text-sm text-gray-600 flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {event._count?.registrations || 0}
                        {event.maxParticipants && ` / ${event.maxParticipants}`}
                      </p>
                      {event.entryFee > 0 && (
                        <p className="text-sm text-gray-600">
                          Costo: {event.entryFee} puntos
                        </p>
                      )}
                      {event.description && (
                        <p className="text-sm text-gray-600 mt-2">{event.description}</p>
                      )}
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      {user?.role === 'ADMIN' ? (
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(event)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteEvent(event.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div>
                          {isUserRegistered(event) ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => unregisterFromEvent(event.id)}
                            >
                              <UserMinus className="h-4 w-4 mr-1" />
                              Desinscribirse
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => registerForEvent(event.id)}
                              disabled={isEventFull(event)}
                            >
                              <UserPlus className="h-4 w-4 mr-1" />
                              Inscribirse
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="past">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map((event) => (
                <Card key={event.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      {event.name}
                      <Badge variant="secondary">Pasado</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(event.date).toLocaleString()}
                      </p>
                      {event.location && (
                        <p className="text-sm text-gray-600 flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {event.location}
                        </p>
                      )}
                      <p className="text-sm text-gray-600 flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        Participantes: {event.registrations?.length || 0}
                      </p>
                      {event.description && (
                        <p className="text-sm text-gray-600 mt-2">{event.description}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Edit Dialog */}
        <Dialog open={!!editingEvent} onOpenChange={(open) => !open && setEditingEvent(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Evento</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-name" className="text-right">Nombre</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-description" className="text-right">Descripción</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-date" className="text-right">Fecha y Hora</Label>
                <Input
                  id="edit-date"
                  type="datetime-local"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-location" className="text-right">Ubicación</Label>
                <Input
                  id="edit-location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-maxParticipants" className="text-right">Cupo Máximo</Label>
                <Input
                  id="edit-maxParticipants"
                  type="number"
                  value={formData.maxParticipants}
                  onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-entryFee" className="text-right">Costo de Inscripción</Label>
                <Input
                  id="edit-entryFee"
                  type="number"
                  value={formData.entryFee}
                  onChange={(e) => setFormData({ ...formData, entryFee: e.target.value })}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={updateEvent}>Actualizar Evento</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}