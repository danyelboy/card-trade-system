// app/api/auth/[...nextauth]/route.ts
import { handlers } from '../../../../lib/auth'   // ← Ruta corregida

export const { GET, POST } = handlers