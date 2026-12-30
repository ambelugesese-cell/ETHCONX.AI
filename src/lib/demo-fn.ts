import { DEMO_TABLES } from "./demo-data";

type FilterFn = (row: any) => boolean;

function createQueryBuilder(table: string) {
  if (!DEMO_TABLES[table]) {
    DEMO_TABLES[table] = [];
  }
  const rows = DEMO_TABLES[table];
  const filters: FilterFn[] = [];
  let orderBy: { col: string; asc: boolean } | null = null;
  let limitCount: number | null = null;
  let mode: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  let payload: any = null;
  let isSingle = false;

  const execute = async (): Promise<{ data: any; error: null; count: number }> => {
    if (mode === "insert") {
      const items = Array.isArray(payload) ? payload : [payload];
      const inserted = items.map((item) => ({
        id: item.id || `${table}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        created_at: item.created_at || new Date().toISOString(),
        ...item,
      }));
      rows.unshift(...inserted);
      return { data: isSingle ? inserted[0] : inserted, error: null, count: inserted.length };
    }

    if (mode === "upsert") {
      const items = Array.isArray(payload) ? payload : [payload];
      const result: any[] = [];
      for (const item of items) {
        const idx = item.id ? rows.findIndex((r) => r.id === item.id) : -1;
        if (idx >= 0) {
          rows[idx] = { ...rows[idx], ...item, updated_at: new Date().toISOString() };
          result.push(rows[idx]);
        } else {
          const created = {
            id: item.id || `${table}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            created_at: item.created_at || new Date().toISOString(),
            ...item,
          };
          rows.unshift(created);
          result.push(created);
        }
      }
      return { data: isSingle ? result[0] : result, error: null, count: result.length };
    }

    if (mode === "update") {
      const updated: any[] = [];
      for (let i = 0; i < rows.length; i++) {
        if (filters.every((f) => f(rows[i]))) {
          rows[i] = { ...rows[i], ...payload, updated_at: new Date().toISOString() };
          updated.push(rows[i]);
        }
      }
      return { data: isSingle ? updated[0] ?? null : updated, error: null, count: updated.length };
    }

    if (mode === "delete") {
      const remaining: any[] = [];
      const deleted: any[] = [];
      for (const r of rows) {
        if (filters.every((f) => f(r))) {
          deleted.push(r);
        } else {
          remaining.push(r);
        }
      }
      DEMO_TABLES[table] = remaining;
      return { data: isSingle ? deleted[0] ?? null : deleted, error: null, count: deleted.length };
    }

    let result = rows.filter((r) => filters.every((f) => f(r)));
    if (orderBy) {
      const { col, asc } = orderBy;
      result = [...result].sort((a, b) => {
        const va = a?.[col] ?? "";
        const vb = b?.[col] ?? "";
        if (va < vb) return asc ? -1 : 1;
        if (va > vb) return asc ? 1 : -1;
        return 0;
      });
    }
    const total = result.length;
    if (limitCount !== null) {
      result = result.slice(0, limitCount);
    }
    return { data: isSingle ? result[0] ?? null : result, error: null, count: total };
  };

  const builder: any = {
    select: () => builder,
    insert: (data: any) => {
      mode = "insert";
      payload = data;
      return builder;
    },
    update: (data: any) => {
      mode = "update";
      payload = data;
      return builder;
    },
    upsert: (data: any) => {
      mode = "upsert";
      payload = data;
      return builder;
    },
    delete: () => {
      mode = "delete";
      return builder;
    },
    eq: (col: string, val: any) => {
      filters.push((r) => r?.[col] === val);
      return builder;
    },
    neq: (col: string, val: any) => {
      filters.push((r) => r?.[col] !== val);
      return builder;
    },
    gte: (col: string, val: any) => {
      filters.push((r) => r?.[col] >= val);
      return builder;
    },
    lte: (col: string, val: any) => {
      filters.push((r) => r?.[col] <= val);
      return builder;
    },
    in: (col: string, vals: any[]) => {
      filters.push((r) => Array.isArray(vals) && vals.includes(r?.[col]));
      return builder;
    },
    ilike: (col: string, pattern: string) => {
      const needle = pattern.replace(/%/g, "").toLowerCase();
      filters.push((r) => String(r?.[col] ?? "").toLowerCase().includes(needle));
      return builder;
    },
    or: () => builder,
    order: (col: string, opts?: { ascending?: boolean }) => {
      orderBy = { col, asc: opts?.ascending ?? true };
      return builder;
    },
    limit: (n: number) => {
      limitCount = n;
      return builder;
    },
    single: () => {
      isSingle = true;
      return execute();
    },
    maybeSingle: () => {
      isSingle = true;
      return execute();
    },
    then: (resolve: (v: any) => any, reject?: (e: any) => any) => execute().then(resolve, reject),
  };

  return builder;
}

export const demoDb = {
  from: (table: string) => createQueryBuilder(table),
  rpc: async () => ({ data: null, error: null }),
  storage: {
    from: () => ({
      createSignedUploadUrl: async (path: string) => ({
        data: { signedUrl: "", path, token: "demo-token" },
        error: null,
      }),
      createSignedUrl: async (path: string) => ({
        data: { signedUrl: path },
        error: null,
      }),
      getPublicUrl: (path: string) => ({ data: { publicUrl: path } }),
    }),
  },
} as any;

export function demoServerFn(_opts?: { method?: "GET" | "POST" }) {
  let validator: ((d: any) => any) | undefined;

  const chain = {
    middleware: (_mw: any) => chain,
    inputValidator: (fn: (d: any) => any) => {
      validator = fn;
      return chain;
    },
    validator: (fn: (d: any) => any) => {
      validator = fn;
      return chain;
    },
    handler: <TInput = any, TOutput = any>(
      fn: (ctx: { data: TInput; context: { userId: string; supabase: any } }) => Promise<TOutput> | TOutput,
    ) => {
      return async (opts?: { data?: TInput }): Promise<TOutput> => {
        const parsed = validator ? validator(opts?.data) : (opts?.data as TInput);
        return fn({
          data: parsed,
          context: { userId: "demo-user-001", supabase: demoDb },
        });
      };
    },
  };

  return chain;
}
