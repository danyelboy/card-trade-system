import { auth } from './lib/auth'

export default auth((req) => {
  const { nextUrl } = req
  const { pathname } = nextUrl

  // Rutas públicas (no requieren login)
  if (pathname === '/' || pathname === '/login' || pathname.startsWith('/api/auth')) {
    return
  }

  // Si no hay sesión → redirigir a login
  if (!req.auth) {
    return Response.redirect(new URL('/login', nextUrl))
  }

  // TEMPORAL: Permitir /admin a cualquier usuario autenticado (para probar)
  if (pathname.startsWith('/admin')) {
    return   // ← permite el acceso
  }
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
}