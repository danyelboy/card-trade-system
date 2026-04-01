'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Download, Filter, TrendingUp, Users, Gift, Calendar } from 'lucide-react'
import { PDFDownloadLink } from '@react-pdf/renderer'
import PDFReport from './PDFReport'   // ← Asegúrate de que este archivo exista

export default function ReportsPage() {
  const [reportData, setReportData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('30')
  const [type, setType] = useState('all')

  const fetchReports = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/reports?period=${period}&type=${type}`)
      const data = await res.json()
      setReportData(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [period, type])

  if (loading) return <div className="p-8 text-center">Cargando reportes...</div>

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            📊 Reportes y Estadísticas
          </h1>

          {/* Botón Exportar PDF */}
          <PDFDownloadLink
            document={<PDFReport data={reportData} period={`Últimos ${period} días`} />}
            fileName={`Reporte_CTS_${new Date().toISOString().slice(0,10)}.pdf`}
          >
            {({ loading }) => (
              <Button disabled={loading} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                {loading ? 'Generando PDF...' : '📄 Exportar a PDF'}
              </Button>
            )}
          </PDFDownloadLink>
        </div>

        {/* Filtros */}
        <div className="flex gap-4 mb-6">
          <div>
            <label className="text-sm font-medium block mb-1">Período</label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Últimos 7 días</SelectItem>
                <SelectItem value="30">Últimos 30 días</SelectItem>
                <SelectItem value="90">Últimos 90 días</SelectItem>
                <SelectItem value="365">Último año</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Tipo de Reporte</label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="sales">Ventas</SelectItem>
                <SelectItem value="points">Puntos</SelectItem>
                <SelectItem value="events">Eventos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tarjetas de resumen */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Ventas Totales</CardTitle>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${reportData?.summary?.totalSales || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Intercambios</CardTitle>
              <Users className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{reportData?.summary?.totalTrades || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Puntos Canjeados</CardTitle>
              <Gift className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{reportData?.summary?.pointsRedeemed || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Eventos Activos</CardTitle>
              <Calendar className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{reportData?.summary?.activeEvents || 0}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="transactions" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="transactions">Transacciones</TabsTrigger>
            <TabsTrigger value="inventory">Inventario</TabsTrigger>
            <TabsTrigger value="sales">Ventas</TabsTrigger>
            <TabsTrigger value="events">Eventos</TabsTrigger>
          </TabsList>

          {/* Tab Transacciones */}
          <TabsContent value="transactions">
            <Card>
              <CardHeader>
                <CardTitle>Transacciones Recientes</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Usuario</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead>Monto</TableHead>
                      <TableHead>Fecha</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reportData?.recentTransactions?.map((t: any) => (
                      <TableRow key={t.id}>
                        <TableCell>{t.type}</TableCell>
                        <TableCell>{t.user?.name}</TableCell>
                        <TableCell>{t.description}</TableCell>
                        <TableCell className={t.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                          ${t.amount}
                        </TableCell>
                        <TableCell>{new Date(t.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Inventario */}
          <TabsContent value="inventory">
            <Card>
              <CardHeader>
                <CardTitle>Stock Bajo / Cartas Más Vendidas</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Aquí puedes mostrar lowStockItems y topSellingCards */}
                <p className="text-gray-500">Contenido de Inventario (pendiente de datos completos)</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Ventas y Eventos (puedes expandir más adelante) */}
          <TabsContent value="sales">
            <Card><CardContent><p className="text-gray-500 p-8 text-center">Resumen de Ventas (en desarrollo)</p></CardContent></Card>
          </TabsContent>
          <TabsContent value="events">
            <Card><CardContent><p className="text-gray-500 p-8 text-center">Estadísticas de Eventos (en desarrollo)</p></CardContent></Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}