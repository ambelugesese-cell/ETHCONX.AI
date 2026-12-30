import { createMiddleware } from '@tanstack/react-start'
import { demoDb } from '@/lib/demo-fn'

export const requireSupabaseAuth = createMiddleware({ type: 'function' }).server(
  async ({ next }: any) => {
    return next({
      context: {
        supabase: demoDb,
        userId: 'demo-user-001',
        claims: { sub: 'demo-user-001' },
      },
    })
  },
)
