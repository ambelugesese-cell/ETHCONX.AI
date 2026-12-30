import { createMiddleware } from '@tanstack/react-start'

// Detached from Supabase: pass-through middleware for demo mode
export const attachSupabaseAuth = createMiddleware({ type: 'function' }).client(
  async ({ next }) => {
    return next({
      headers: {},
    })
  },
)
