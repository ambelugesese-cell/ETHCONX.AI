// Detached from Supabase: safe in-memory stub for demo mode.
const noopQuery = {
  select: () => noopQuery,
  insert: () => Promise.resolve({ data: null, error: null }),
  update: () => noopQuery,
  delete: () => noopQuery,
  eq: () => noopQuery,
  neq: () => noopQuery,
  gte: () => noopQuery,
  order: () => noopQuery,
  limit: () => noopQuery,
  single: () => Promise.resolve({ data: null, error: null }),
  maybeSingle: () => Promise.resolve({ data: null, error: null }),
  then: (resolve: (val: { data: unknown[]; error: null; count: number }) => void) =>
    resolve({ data: [], error: null, count: 0 }),
};

export const supabase = {
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signInWithPassword: async () => ({ data: null, error: null }),
    signUp: async () => ({ data: null, error: null }),
    signOut: async () => ({ error: null }),
    updateUser: async () => ({ data: null, error: null }),
    resetPasswordForEmail: async () => ({ data: null, error: null }),
    resend: async () => ({ data: null, error: null }),
  },
  from: () => noopQuery,
  rpc: async () => ({ data: null, error: null }),
  functions: {
    invoke: async () => ({ data: null, error: null }),
  },
  storage: {
    from: () => ({
      upload: async () => ({ data: null, error: null }),
      getPublicUrl: () => ({ data: { publicUrl: "" } }),
    }),
  },
} as any;
