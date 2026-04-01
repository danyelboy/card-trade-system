import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Bienvenido al Card Trade System, {session.user.name}
          </h1>
          <p className="text-sm text-gray-600 mb-8">
            Rol: {session.user.role}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Common features */}
            <Card>
              <CardHeader>
                <CardTitle>Mi Inventario</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Gestiona tus cartas y productos
                </p>
                <Button asChild>
                  <Link href="/inventory">Ver Inventario</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Intercambios</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Crea y gestiona intercambios
                </p>
                <Button asChild>
                  <Link href="/trades">Ver Intercambios</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Admin features */}
            {session.user.role === 'ADMIN' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Gestión de Cartas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Administra el catálogo de cartas
                    </p>
                    <Button asChild>
                      <Link href="/admin/cards">Administrar Cartas</Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Gestión de Productos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Administra productos sellados
                    </p>
                    <Button asChild>
                      <Link href="/admin/products">Administrar Productos</Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Reportes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Ver reportes y estadísticas
                    </p>
                    <Button asChild>
                      <Link href="/admin/reports">Ver Reportes</Link>
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Client features */}
            {session.user.role === 'CLIENTE' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Mis Puntos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Consulta tu saldo de puntos
                    </p>
                    <Button asChild>
                      <Link href="/points">Ver Puntos</Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Eventos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Inscríbete en torneos y eventos
                    </p>
                    <Button asChild>
                      <Link href="/events">Ver Eventos</Link>
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}